<?php
// Anastasia Burtovyy
// Shared helpers for the marketplace endpoints.
// Loaded by bootstrap.php, which every endpoint includes. Don't include it directly.

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

// never let the browser cache API answers (Today's Picks must change on every refresh)
header('Cache-Control: no-store');

if (file_exists(__DIR__ . '/geo_config.php')) {
    require __DIR__ . '/geo_config.php';
}

const LISTING_CATEGORIES = ['Class material', 'Electronics', 'Housing', 'Furniture'];
const LISTING_STATUSES   = ['Active', 'Sold', 'Removed'];
const LISTING_UPLOAD_DIR = __DIR__ . '/../uploads/listings/';
const LISTING_UPLOAD_URL = 'uploads/listings/';
const MAX_IMAGE_BYTES    = 5 * 1024 * 1024; // 5 MB

// Any uncaught error (DB down, etc.) becomes a clean JSON 500
set_exception_handler(function ($e) {
    error_log($e);
    http_response_code(500);
    echo json_encode(['error' => 'Server error', 'detail' => $e->getMessage()]);
});

function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

function require_method(string $method): void {
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        fail(405, "$method only");
    }
}

// Works for JSON bodies (like the other endpoints) AND multipart/form-data (needed for image upload)
function read_input(): array {
    $ct = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($ct, 'application/json') !== false) {
        $data = json_decode(file_get_contents('php://input'), true);
        return is_array($data) ? $data : [];
    }
    // When a request is bigger than PHP's post_max_size, PHP silently throws away the whole body
    // (fields AND photo). Without this check the student would just see "title is required".
    if (empty($_POST) && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        fail(413, 'That upload is too large. Please use a photo under 5 MB.');
    }
    return $_POST;
}

function query_rows(mysqli $conn, string $sql, string $types = '', array $params = []): array {
    $stmt = $conn->prepare($sql);
    if ($types !== '') {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function run_query(mysqli $conn, string $sql, string $types = '', array $params = []): mysqli_stmt {
    $stmt = $conn->prepare($sql);
    if ($types !== '') {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    return $stmt;
}

// Number of characters in a text. Uses mbstring when it is installed, otherwise counts UTF-8 characters itself,
// so the marketplace also works on PHP installs where the mbstring extension is switched off.
function text_len(string $s): int {
    if (function_exists('mb_strlen')) {
        return mb_strlen($s);
    }
    $count = preg_match_all('/./us', $s);
    return $count === false ? strlen($s) : $count;
}

function blank($v): bool {
    return $v === null || $v === '';
}

// =====================================================================
// LOCATION: postal codes, geocoding, IP lookup, distances
// =====================================================================

// 'h3a0g4' / 'H3A 0G4' -> 'H3A 0G4'. Returns null if it isn't a valid Canadian postal code.
function normalize_postal_code($raw): ?string {
    $p = strtoupper(preg_replace('/[\s-]+/', '', (string)$raw));
    if (!preg_match('/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/', $p)) {
        return null;
    }
    return substr($p, 0, 3) . ' ' . substr($p, 3);
}

// GET a URL and decode the JSON. Throws RuntimeException if the service can't be reached.
// A 404 is treated as "nothing found" and returns []. The real reason for a failure goes to the PHP error log
// (look at the window where `php -S` is running).
function http_get_json(string $url, array $headers = []): array {
    $headers[] = 'Accept: application/json';
    // On a laptop with XAMPP, PHP often has no list of trusted certificates and every https call fails with
    // "SSL certificate problem". geo_config.php can switch the check off for local testing only.
    $verify = !(defined('GEO_SSL_VERIFY') && GEO_SSL_VERIFY === false);
    $code = 200;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_HTTPHEADER     => $headers,
            CURLOPT_SSL_VERIFYPEER => $verify,
            CURLOPT_SSL_VERIFYHOST => $verify ? 2 : 0,
        ]);
        $body = curl_exec($ch);
        $err  = curl_error($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (PHP_VERSION_ID < 80000) {
            curl_close($ch);
        }
    } else {
        $ctx = stream_context_create([
            'http' => ['timeout' => 8, 'header' => implode("\r\n", $headers)],
            'ssl'  => ['verify_peer' => $verify, 'verify_peer_name' => $verify],
        ]);
        $body = @file_get_contents($url, false, $ctx);
        $err  = $body === false ? 'request failed (is the openssl extension enabled in php.ini?)' : '';
    }

    if ($body === false || $body === null || $err !== '') {
        throw new RuntimeException("Could not reach $url: $err");
    }
    if ($code === 404) {
        return [];
    }
    if ($code >= 400) {
        throw new RuntimeException("$url answered HTTP $code");
    }
    $data = json_decode($body, true);
    if (!is_array($data)) {
        throw new RuntimeException("$url did not return JSON");
    }
    return $data;
}

// Asks Google (if GOOGLE_GEOCODING_KEY is set in geo_config.php) or OpenStreetMap Nominatim.
// Returns [lat, lng] or null if the postal code can't be found. Throws RuntimeException if the service is down.
function geocode_with_provider(string $postal): ?array {
    if (defined('GOOGLE_GEOCODING_KEY') && GOOGLE_GEOCODING_KEY !== '') {
        $url = 'https://maps.googleapis.com/maps/api/geocode/json?address=' . urlencode($postal)
             . '&components=' . urlencode('country:CA') . '&key=' . urlencode(GOOGLE_GEOCODING_KEY);
        $d = http_get_json($url);
        $status = $d['status'] ?? '';
        if ($status === 'ZERO_RESULTS') return null;
        if ($status !== 'OK') {
            throw new RuntimeException('Google Geocoding error: ' . $status);
        }
        $loc = $d['results'][0]['geometry']['location'] ?? null;
        return $loc ? [(float)$loc['lat'], (float)$loc['lng']] : null;
    }

    $fsa = substr($postal, 0, 3);

    // 1) OpenStreetMap Nominatim (free). Full codes are sparse in OpenStreetMap, so try the whole code,
    //    then the first 3 characters.
    $nominatimError = null;
    try {
        foreach ([$postal, $fsa] as $query) {
            $url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&country=Canada&postalcode='
                 . urlencode($query);
            $d = http_get_json($url, ['User-Agent: WeLink-COMP307-student-project']);
            if (!empty($d[0]['lat']) && !empty($d[0]['lon'])) {
                return [(float)$d[0]['lat'], (float)$d[0]['lon']];
            }
        }
    } catch (RuntimeException $e) {
        error_log($e->getMessage());
        $nominatimError = $e;
    }

    // 2) Zippopotam (free, no key): only knows the first 3 characters, which is plenty for a map pin
    try {
        $d = http_get_json('https://api.zippopotam.us/ca/' . urlencode($fsa));
        $p = $d['places'][0] ?? null;
        if ($p && isset($p['latitude'], $p['longitude'])) {
            return [(float)$p['latitude'], (float)$p['longitude']];
        }
    } catch (RuntimeException $e) {
        error_log($e->getMessage());
        if ($nominatimError) {
            throw $e;   // both services unreachable
        }
    }
    return null;
}

// Cached geocoding. $postal must already be normalized. Returns [lat, lng] or null. May throw RuntimeException.
function geocode_postal_code(mysqli $conn, string $postal): ?array {
    $hit = query_rows($conn, 'SELECT latitude, longitude FROM postal_code_cache WHERE postal_code = ?', 's', [$postal]);
    if ($hit) {
        return [(float)$hit[0]['latitude'], (float)$hit[0]['longitude']];
    }
    $coords = geocode_with_provider($postal);
    if ($coords) {
        $provider = (defined('GOOGLE_GEOCODING_KEY') && GOOGLE_GEOCODING_KEY !== '') ? 'google' : 'nominatim';
        run_query($conn,
            'INSERT IGNORE INTO postal_code_cache (postal_code, latitude, longitude, provider) VALUES (?, ?, ?, ?)',
            'sdds', [$postal, $coords[0], $coords[1], $provider]);
    }
    return $coords;
}

// Same as geocode_postal_code but answers the HTTP request with a clear error instead of returning null.
function geocode_or_fail(mysqli $conn, string $postal): array {
    try {
        $coords = geocode_postal_code($conn, $postal);
    } catch (RuntimeException $e) {
        error_log($e->getMessage());
        fail(503, 'Could not look up that postal code right now. Please try again in a moment.');
    }
    if (!$coords) {
        fail(422, "We couldn't find the postal code $postal");
    }
    return $coords;
}

// Coordinates sent by the BROWSER next to a postal code. The browser can look a code up even when this server
// can't (no certificate problems, works on any server), so the frontend does the lookup and sends the result.
// Only points inside Canada are accepted. Returns [lat, lng] or null.
function hint_coords(array $in): ?array {
    $lat = $in['latitude'] ?? null;
    $lng = $in['longitude'] ?? null;
    if (!is_numeric($lat) || !is_numeric($lng)) {
        return null;
    }
    $lat = (float)$lat;
    $lng = (float)$lng;
    if ($lat < 41.0 || $lat > 84.0 || $lng < -142.0 || $lng > -52.0) {
        return null;
    }
    return [$lat, $lng];
}

// Like geocode_or_fail, but never stops the request: returns [lat, lng], or null when the code could not be placed
// (lookup service down, or code unknown). Listings use it: they are still saved, just without a map pin.
function geocode_or_null(mysqli $conn, string $postal): ?array {
    try {
        return geocode_postal_code($conn, $postal);
    } catch (RuntimeException $e) {
        error_log($e->getMessage());
        return null;
    }
}

function client_ip(): string {
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if ($xff !== '') {
        return trim(explode(',', $xff)[0]);
    }
    return $_SERVER['REMOTE_ADDR'] ?? '';
}

// Rough [lat, lng] (city level) from the caller's IP address. Last-resort fallback.
function ip_to_coords(): array {
    $ip = client_ip();
    // private / local addresses (192.168.x.x, 127.0.0.1, ...) can't be located
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
        fail(422, "We couldn't work out your location from your IP address. Please enter your postal code instead.");
    }
    try {
        $d = http_get_json('https://ipwho.is/' . urlencode($ip));
    } catch (RuntimeException $e) {
        error_log($e->getMessage());
        fail(503, 'Could not look up your location right now. Please enter your postal code instead.');
    }
    if (empty($d['success']) || !isset($d['latitude'], $d['longitude'])) {
        fail(422, "We couldn't work out your location from your IP address. Please enter your postal code instead.");
    }
    return [(float)$d['latitude'], (float)$d['longitude']];
}

// The viewer's saved location as ['lat' => .., 'lng' => ..], or null if we don't know where they are
function viewer_origin(mysqli $conn, int $studentId): ?array {
    $r = query_rows($conn, 'SELECT latitude, longitude FROM student_locations WHERE student_id = ?', 'i', [$studentId]);
    return $r ? ['lat' => (float)$r[0]['latitude'], 'lng' => (float)$r[0]['longitude']] : null;
}

// Haversine distance in km from ($lat,$lng) to a listing. Inlined as floats (cast first, so it is injection-safe).
function distance_sql(float $lat, float $lng): string {
    $lat = sprintf('%.6F', $lat);
    $lng = sprintf('%.6F', $lng);
    return "(6371 * ACOS(LEAST(1, COS(RADIANS($lat)) * COS(RADIANS(l.latitude)) "
         . "* COS(RADIANS(l.longitude) - RADIANS($lng)) + SIN(RADIANS($lat)) * SIN(RADIANS(l.latitude)))))";
}

// =====================================================================
// LISTINGS
// =====================================================================

// One SELECT used everywhere so every endpoint returns the same shape.
// The only "?" is the viewer's student_id (used to compute "saved").
// Pass the viewer's origin to also get distance_km.
function listing_select(?array $origin = null): string {
    $dist = $origin ? ', ' . distance_sql($origin['lat'], $origin['lng']) . ' AS distance_km' : '';
    return "
    SELECT l.listing_id, l.seller_id, l.title, l.description, l.price, l.category,
           l.postal_code, l.location_text, l.contact_info, l.latitude, l.longitude, l.image_path,
           l.lease_start, l.lease_end, l.bedrooms, l.status, l.created_at,
           p.firstname AS seller_firstname, p.lastname AS seller_lastname,
           (s.student_id IS NOT NULL) AS saved$dist
    FROM listings l
    LEFT JOIN profile p ON p.student_id = l.seller_id
    LEFT JOIN saved_listings s ON s.listing_id = l.listing_id AND s.student_id = ?";
}

function format_listing(array $r, int $viewerId): array {
    $mine = (int)$r['seller_id'] === $viewerId;
    return [
        'listing_id'    => (int)$r['listing_id'],
        'seller_id'     => (int)$r['seller_id'],
        'seller_name'   => trim(($r['seller_firstname'] ?? '') . ' ' . ($r['seller_lastname'] ?? '')) ?: 'Student ' . $r['seller_id'],
        'is_mine'       => $mine,
        'title'         => $r['title'],
        'description'   => $r['description'] ?? '',
        'price'         => (float)$r['price'],
        'category'      => $r['category'],
        'postal_area'   => substr($r['postal_code'], 0, 3),        // e.g. 'H3A' (public)
        'postal_code'   => $mine ? $r['postal_code'] : null,       // full code only for the seller
        'location_text' => $r['location_text'],
        'contact_info'  => $r['contact_info'] ?? '',
        'latitude'      => $r['latitude'] !== null ? (float)$r['latitude'] : null,
        'longitude'     => $r['longitude'] !== null ? (float)$r['longitude'] : null,
        'distance_km'   => isset($r['distance_km']) ? round((float)$r['distance_km'], 1) : null,
        'image_url'     => $r['image_path'],   // relative: frontend uses `${API}/${image_url}`
        'lease_start'   => $r['lease_start'],
        'lease_end'     => $r['lease_end'],
        'bedrooms'      => $r['bedrooms'] !== null ? (int)$r['bedrooms'] : null,
        'status'        => $r['status'],
        'saved'         => (bool)$r['saved'],
        'created_at'    => $r['created_at'],
    ];
}

function valid_date(string $d): bool {
    $dt = DateTime::createFromFormat('Y-m-d', $d);
    return $dt && $dt->format('Y-m-d') === $d;
}

// Validates the listing fields that are present in $in.
// $partial = true  -> only validate keys that were sent (update)
// $partial = false -> title, price, category and postal_code are required (create)
// Coordinates are NOT accepted from the client: the endpoints geocode postal_code themselves.
// Returns [column => value] ready for the database. Calls fail(400) on bad input.
function validate_listing_fields(array $in, bool $partial): array {
    $out = [];

    if (!$partial || array_key_exists('title', $in)) {
        $t = trim((string)($in['title'] ?? ''));
        if ($t === '' || text_len($t) > 100) fail(400, 'title is required (max 100 characters)');
        $out['title'] = $t;
    }
    if (array_key_exists('description', $in)) {
        $d = trim((string)$in['description']);
        if (text_len($d) > 2000) fail(400, 'description is limited to 2000 characters');
        $out['description'] = $d;
    }
    if (!$partial || array_key_exists('price', $in)) {
        $p = $in['price'] ?? null;
        if (!is_numeric($p) || $p < 0 || $p > 99999999.99) fail(400, 'price must be a number >= 0');
        $out['price'] = round((float)$p, 2);
    }
    if (!$partial || array_key_exists('category', $in)) {
        $c = $in['category'] ?? null;
        if (!in_array($c, LISTING_CATEGORIES, true)) {
            fail(400, 'category must be one of: ' . implode(', ', LISTING_CATEGORIES));
        }
        $out['category'] = $c;
    }
    if (!$partial || array_key_exists('postal_code', $in)) {
        $pc = normalize_postal_code($in['postal_code'] ?? '');
        if ($pc === null) fail(400, 'postal_code is required and must be a valid Canadian postal code, like H3A 0G4');
        $out['postal_code'] = $pc;
    }
    if (array_key_exists('location_text', $in)) {
        $l = trim((string)$in['location_text']);
        if (text_len($l) > 100) fail(400, 'location_text is limited to 100 characters');
        $out['location_text'] = $l === '' ? null : $l;
    }
    if (!$partial || array_key_exists('contact_info', $in)) {
        $ci = trim((string)($in['contact_info'] ?? ''));
        if ($ci === '' || text_len($ci) > 150) fail(400, 'contact_info is required (max 150 characters)');
        $out['contact_info'] = $ci;
    }

    // lease extras (only meaningful for Housing)
    foreach (['lease_start', 'lease_end'] as $k) {
        if (array_key_exists($k, $in)) {
            if (blank($in[$k])) {
                $out[$k] = null;
            } elseif (is_string($in[$k]) && valid_date($in[$k])) {
                $out[$k] = $in[$k];
            } else {
                fail(400, "$k must be a date like 2027-01-31");
            }
        }
    }
    if (!empty($out['lease_start']) && !empty($out['lease_end']) && $out['lease_end'] < $out['lease_start']) {
        fail(400, 'lease_end must be after lease_start');
    }
    if (array_key_exists('bedrooms', $in)) {
        if (blank($in['bedrooms'])) {
            $out['bedrooms'] = null;
        } else {
            $b = filter_var($in['bedrooms'], FILTER_VALIDATE_INT);
            if ($b === false || $b < 0 || $b > 20) fail(400, 'bedrooms must be a whole number between 0 and 20');
            $out['bedrooms'] = $b;
        }
    }
    return $out;
}

// prepared-statement type letter for each column
const LISTING_COLUMN_TYPES = [
    'title' => 's', 'description' => 's', 'price' => 'd', 'category' => 's',
    'postal_code' => 's', 'location_text' => 's', 'contact_info' => 's', 'latitude' => 'd', 'longitude' => 'd',
    'lease_start' => 's', 'lease_end' => 's', 'bedrooms' => 'i',
    'image_path' => 's', 'status' => 's',
];

// Handles an optional uploaded file named "image". Returns the relative path, or null if none was sent.
function save_listing_image(): ?string {
    if (!isset($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    $f = $_FILES['image'];
    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE) {
        fail(413, 'That photo is too large. Please use one under 5 MB.');
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        fail(400, 'The photo upload failed (error code ' . $f['error'] . ')');
    }
    if ($f['size'] > MAX_IMAGE_BYTES) {
        fail(413, 'That photo is too large. Please use one under 5 MB.');
    }

    // getimagesize reads the real file header (needs no PHP extension) and proves it is a picture,
    // whatever the file is called
    $info = @getimagesize($f['tmp_name']);
    $mime = $info['mime'] ?? '';
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!isset($allowed[$mime])) {
        fail(400, 'The photo must be a JPG, PNG or WebP image');
    }

    if (!is_dir(LISTING_UPLOAD_DIR) && !mkdir(LISTING_UPLOAD_DIR, 0775, true)) {
        fail(500, 'The server cannot create the uploads folder');
    }
    $name = bin2hex(random_bytes(12)) . '.' . $allowed[$mime];
    if (!move_uploaded_file($f['tmp_name'], LISTING_UPLOAD_DIR . $name)) {
        fail(500, 'The server could not save the photo (is backend/uploads writable?)');
    }
    return LISTING_UPLOAD_URL . $name;
}

function delete_listing_image(?string $path): void {
    if ($path && strpos($path, LISTING_UPLOAD_URL) === 0) {
        $file = LISTING_UPLOAD_DIR . basename($path);
        if (is_file($file)) unlink($file);
    }
}

// Loads a listing row (raw) or null
function find_listing(mysqli $conn, int $id): ?array {
    $rows = query_rows($conn, "SELECT * FROM listings WHERE listing_id = ?", 'i', [$id]);
    return $rows[0] ?? null;
}
