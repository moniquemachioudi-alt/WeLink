<?php
require 'backend/require_login.php';
require 'backend/db.php';

$sql = "
SELECT s.student_id, p.firstname, p.lastname,
       COALESCE(h.shared_hobbies, 0) AS shared_hobbies,
       COALESCE(c.shared_courses, 0) AS shared_courses,
       COALESCE(h.shared_hobbies, 0) + 2 * COALESCE(c.shared_courses, 0) AS score
FROM users s
LEFT JOIN profile p ON p.student_id = s.student_id
LEFT JOIN (
    SELECT b.student_id, COUNT(DISTINCT a.hobby_id) AS shared_hobbies
    FROM student_hobbies a
    JOIN student_hobbies b
      ON a.hobby_id = b.hobby_id AND b.student_id <> a.student_id
    WHERE a.student_id = ?
    GROUP BY b.student_id
) h ON h.student_id = s.student_id
LEFT JOIN (
    SELECT b.student_id, COUNT(DISTINCT a.courses_id) AS shared_courses
    FROM student_courses a
    JOIN student_courses b
      ON a.courses_id = b.courses_id
     AND a.season = b.season
     AND a.year = b.year
     AND b.student_id <> a.student_id
    WHERE a.student_id = ?
    GROUP BY b.student_id
) c ON c.student_id = s.student_id
WHERE s.student_id <> ?
  AND (h.shared_hobbies IS NOT NULL OR c.shared_courses IS NOT NULL)
ORDER BY score DESC, s.student_id
LIMIT 20";

$stmt = $conn->prepare($sql);
$stmt->bind_param('iii', $studentId, $studentId, $studentId);
$stmt->execute();
$rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

foreach ($rows as &$r) {
    $r['student_id']     = (int)$r['student_id'];
    $r['shared_hobbies'] = (int)$r['shared_hobbies'];
    $r['shared_courses'] = (int)$r['shared_courses'];
    $r['score']          = (int)$r['score'];
}

echo json_encode(['matches' => $rows]);

?>