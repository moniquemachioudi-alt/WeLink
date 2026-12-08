<?php
// Anastasia Burtovyy
// GET /marketplace/get_listings.php
// Browse / search / filter. All params optional:
//   q=textbook            search title + description
//   category=Housing      Class material | Electronics | Housing | Furniture
//   min_price, max_price
//   sort=newest|price_asc|price_desc|distance   (default newest; distance = nearest first)
//   max_km=5              only listings within 5 km of me
//   lat, lng              measure distance from here instead of my saved location (e.g. a place on the map)
//   picks=1               "Today's Picks": a NEW random selection on every request (so every page refresh)
//   exclude_mine=1        hide my own listings
//   pins=1                for the map: slim objects, only listings that have coordinates, limit up to 200
//   north,south,east,west only listings inside this map box (send all four)
//   limit (default 24, max 100), offset
// Each listing has distance_km (null if I have no saved location). The answer also has "origin" (where
// distances are measured from, or null).
require __DIR__ . '/bootstrap.php';   // login + database + helpers

require_method('GET');

// ---- where is the viewer? (explicit lat/lng wins over the saved location) ----
$origin = null;
if (!blank($_GET['lat'] ?? null) || !blank($_GET['lng'] ?? null)) {
    $lat = $_GET['lat'] ?? null;
    $lng = $_GET['lng'] ?? null;
    if (!is_numeric($lat) || !is_numeric($lng) || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
        fail(400, 'lat and lng must both be valid numbers');
    }
    $origin = ['lat' => (float)$lat, 'lng' => (float)$lng];
} else {
    $origin = viewer_origin($conn, $studentId);
}
$dist = $origin ? distance_sql($origin['lat'], $origin['lng']) : null;

$where  = ["l.status = 'Active'"];
$types  = 'i';
$params = [$studentId];          // the only "?" inside listing_select() is the "saved" join

$q = trim($_GET['q'] ?? '');
if ($q !== '') {
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $where[] = '(l.title LIKE ? OR l.description LIKE ?)';
    $types .= 'ss';
    array_push($params, $like, $like);
}

if (!empty($_GET['category'])) {
    if (!in_array($_GET['category'], LISTING_CATEGORIES, true)) fail(400, 'Unknown category');
    $where[] = 'l.category = ?';
    $types .= 's';
    $params[] = $_GET['category'];
}

if (!blank($_GET['min_price'] ?? null)) {
    if (!is_numeric($_GET['min_price'])) fail(400, 'min_price must be a number');
    $where[] = 'l.price >= ?';
    $types .= 'd';
    $params[] = (float)$_GET['min_price'];
}
if (!blank($_GET['max_price'] ?? null)) {
    if (!is_numeric($_GET['max_price'])) fail(400, 'max_price must be a number');
    $where[] = 'l.price <= ?';
    $types .= 'd';
    $params[] = (float)$_GET['max_price'];
}

if (!blank($_GET['max_km'] ?? null)) {
    if (!is_numeric($_GET['max_km']) || $_GET['max_km'] <= 0) fail(400, 'max_km must be a positive number');
    if (!$dist) fail(400, 'max_km needs a location: call set_location.php first, or pass lat and lng');
    $where[] = "$dist <= ?";
    $types .= 'd';
    $params[] = (float)$_GET['max_km'];
}

$picks = !empty($_GET['picks']);
$pins  = !empty($_GET['pins']);

if ($picks || !empty($_GET['exclude_mine'])) {
    $where[] = 'l.seller_id <> ?';
    $types .= 'i';
    $params[] = $studentId;
}
if ($pins) {
    $where[] = 'l.latitude IS NOT NULL AND l.longitude IS NOT NULL';
}

// map box
$box = array_map(fn($k) => $_GET[$k] ?? null, ['north', 'south', 'east', 'west']);
if (count(array_filter($box, fn($v) => !blank($v))) > 0) {
    foreach ($box as $v) {
        if (!is_numeric($v)) fail(400, 'north, south, east and west must all be numbers');
    }
    [$north, $south, $east, $west] = array_map('floatval', $box);
    $where[] = 'l.latitude BETWEEN ? AND ? AND l.longitude BETWEEN ? AND ?';
    $types .= 'dddd';
    array_push($params, $south, $north, $west, $east);
}

$maxLimit = $pins ? 200 : 100;
$limit  = min(max((int)($_GET['limit'] ?? ($picks ? 8 : ($pins ? 200 : 24))), 1), $maxLimit);
$offset = max((int)($_GET['offset'] ?? 0), 0);

$sorts = [
    'newest'     => 'l.created_at DESC, l.listing_id DESC',
    'price_asc'  => 'l.price ASC, l.listing_id DESC',
    'price_desc' => 'l.price DESC, l.listing_id DESC',
    'distance'   => 'distance_km IS NULL, distance_km ASC, l.listing_id DESC',
];
$sort = $_GET['sort'] ?? 'newest';
if (!isset($sorts[$sort])) fail(400, 'sort must be newest, price_asc, price_desc or distance');
if ($sort === 'distance' && !$dist) {
    fail(400, 'sort=distance needs a location: call set_location.php first, or pass lat and lng');
}
$orderBy = $sorts[$sort];

if ($picks) {
    $orderBy = 'RAND()';   // different every call -> Today's Picks change on every page refresh
}

$sql = listing_select($origin) . ' WHERE ' . implode(' AND ', $where) . " ORDER BY $orderBy LIMIT $limit OFFSET $offset";
$rows = query_rows($conn, $sql, $types, $params);

$listings = array_map(fn($r) => format_listing($r, $studentId), $rows);

if ($pins) {
    // slim objects: just what a map marker + its popup need
    $keep = array_flip(['listing_id', 'title', 'price', 'category', 'latitude', 'longitude',
                        'image_url', 'distance_km', 'postal_area', 'saved', 'is_mine']);
    $listings = array_map(fn($l) => array_intersect_key($l, $keep), $listings);
}

echo json_encode(['listings' => $listings, 'origin' => $origin]);
