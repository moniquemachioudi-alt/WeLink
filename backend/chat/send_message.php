<?php

// Monique Machioudi
// Yun Lei Lin

// To ensure authetication to be able 
require __DIR__ . '/../require_login.php'; 
require __DIR__ . '/../db_connect.php'; 

// Only allow post requests for sending a message 
if ($_SERVER['REQUEST_METHOD'] !== 'POST'){
    http_response_code(405);
    echo json_encode(['error' => 'POST only']); 
    exit; 
}

// read JSON request body and extract receiver_id and content 

$input = json_decode(file_get_contents('php://input'), true);
$otherId = filter_var($input['student_id'] ?? null, FILTER_VALIDATE_INT);
$content = trim($input['content'] ?? '');


// reject missing/non-integer IDs or messaging yourself
if (!$otherId || $otherId === $studentId) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid student']);
    exit;
}

// reject missing/non-integer IDs or messaging yourself

// PHP's built-in way to count how many characters/bytes are in a message
// use strlen, cause mb_strlen is not installed on McGill server kiet
// if ($content === '' || mb_strlen($content) > 500) {
if ($content === '' || strlen($content) > 500) {
    http_response_code(400);
    echo json_encode(['error' => 'Message must be 1 to 500 characters']);
    exit;
}

// confirm the receiving student actually exists in users
$stmt = $conn->prepare("SELECT 1 FROM users WHERE student_id = ?");
$stmt->bind_param('i', $otherId);
$stmt->execute();
if ($stmt->get_result()->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'No such student']);
    exit;
}

// normalize user pair order so (smaller, larger) always matches the same conversation row
$userOneId = min($studentId, $otherId);
$userTwoId = max($studentId, $otherId);

// wrap both writes in a transaction so we never save a message without updating the thread
$conn->begin_transaction();

try {
    // insert the new message into messages
    $ins = $conn->prepare(
        "INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)"
    );
    $ins->bind_param('iis', $studentId, $otherId, $content);
    $ins->execute();
    $messageId = $conn->insert_id;

    // insert a new conversation row or update last_message_id if the pair already chats
    $conv = $conn->prepare(
        "INSERT INTO conversations (user_1, user_2, last_message_id)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE
             last_message_id = VALUES(last_message_id),
             last_message_at = CURRENT_TIMESTAMP"
    );
    $conv->bind_param('iii', $userOneId, $userTwoId, $messageId);
    $conv->execute();

    // commit both changes together
    $conn->commit();

    echo json_encode([
        'success'     => true,
        'message_id'  => $messageId,
        'sender_id'   => $studentId,
        'receiver_id' => $otherId,
        'content'     => $content
    ]);
} catch (mysqli_sql_exception $e) {
    // roll back partial changes if either query fails
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>