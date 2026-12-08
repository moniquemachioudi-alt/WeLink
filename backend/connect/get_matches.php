<?php

// Monique Machioudi
// Yun Lei Lin

// Finds students sharing a hobby or a same-term course, hides anyone you already have a 
// friends row with, and returns names, shared lists, mutual friends, and matchScore
require __DIR__ . '/../require_login.php';
require __DIR__ . '/../db_connect.php';

function rows($conn, $sql, $types, ...$params) {
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

// accepted friends of student ?, in either direction (2 placeholders)
$FRIENDS = "SELECT receiver_id AS fid FROM friends WHERE sender_id = ? AND status = 'Accepted'
            UNION
            SELECT sender_id AS fid FROM friends WHERE receiver_id = ? AND status = 'Accepted'";

$myFriendCount = count(rows($conn, $FRIENDS, 'ii', $studentId, $studentId));

// Candidates: share a hobby, or a course in the same term, and no friends row either way
$candidates = rows($conn, "
  SELECT c.student_id FROM (
    SELECT b.student_id FROM student_hobbies a
      JOIN student_hobbies b ON a.hobby_id = b.hobby_id AND b.student_id <> a.student_id
      WHERE a.student_id = ?
    UNION
    SELECT b.student_id FROM student_courses a
      JOIN student_courses b ON a.courses_id = b.courses_id
        AND a.season = b.season AND a.year = b.year AND b.student_id <> a.student_id
      WHERE a.student_id = ?
  ) c
  WHERE NOT EXISTS (
    SELECT 1 FROM friends f
    WHERE (f.sender_id = ? AND f.receiver_id = c.student_id)
       OR (f.sender_id = c.student_id AND f.receiver_id = ?)
  )", 'iiii', $studentId, $studentId, $studentId, $studentId);

$matches = [];
foreach ($candidates as $cand) {
    $id = (int)$cand['student_id'];

    $hobbies = array_column(rows($conn,
      "SELECT h.name FROM student_hobbies a
         JOIN student_hobbies b ON a.hobby_id = b.hobby_id
         JOIN hobbies h ON h.hobby_id = a.hobby_id
       WHERE a.student_id = ? AND b.student_id = ? ORDER BY h.name",
      'ii', $studentId, $id), 'name');

    $classes = array_column(rows($conn,
      "SELECT c.name FROM student_courses a
         JOIN student_courses b ON a.courses_id = b.courses_id
           AND a.season = b.season AND a.year = b.year
         JOIN courses c ON c.courses_id = a.courses_id
       WHERE a.student_id = ? AND b.student_id = ? ORDER BY c.name",
      'ii', $studentId, $id), 'name');

    $mutualRows = rows($conn,
      "SELECT p.firstname, p.lastname, x.fid
       FROM ($FRIENDS) x
       JOIN ($FRIENDS) y ON y.fid = x.fid
       LEFT JOIN profile p ON p.student_id = x.fid",
      'iiii', $id, $id, $studentId, $studentId);
    $mutuals = array_map(fn($m) => $m['firstname']
        ? trim($m['firstname'] . ' ' . $m['lastname'])
        : 'Student ' . $m['fid'], $mutualRows);

    $p = rows($conn, "SELECT firstname, lastname, program_major, program_minor
                      FROM profile WHERE student_id = ?", 'i', $id)[0] ?? null;

    // each part is worth a third: 3 hobbies, 9 classes, all of your friends
    $h = min(count($hobbies) / 1, 1);
    $c = min(count($classes) / 1, 1);
    $m = $myFriendCount > 0 ? count($mutuals) / $myFriendCount : 0;
    $pct = (int)round(100 / 3 * ($h + $c + $m));

    $matches[] = [
        'student_id'    => $id,
        'firstname'     => $p['firstname'] ?? 'Student',
        'lastname'      => $p['lastname'] ?? (string)$id,
        'major'         => $p['program_major'] ?? null,
        'minor'         => $p['program_minor'] ?? null,
        'matchScore'    => $pct,
        'mutuals'       => $mutuals,
        'sharedClasses' => $classes,
        'sharedHobbies' => $hobbies,
    ];
}

usort($matches, fn($a, $b) => $b['matchScore'] <=> $a['matchScore']);
echo json_encode(['matches' => array_slice($matches, 0, 20)]);

?>