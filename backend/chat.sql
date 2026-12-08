-- Monique Machioudi
-- Yun Lei Lin

-- The chat history, everytime you hit send, you insert a row in this table. 

CREATE TABLE messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY, 
    sender_id INT NOT NULL, 
    receiver_id INT NOT NULL, 
    content VARCHAR(500) NOT NULL, 
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (sender_id) REFERENCES users(student_id) ON DELETE CASCADE, 
    FOREIGN KEY (receiver_id) REFERENCES users(student_id) ON DELETE CASCADE, 
    INDEX index_chat (sender_id, receiver_id, sent_at)

);

-- Tracks the threads between Users, so that we can list who a student
-- has chatted with and preview teh most recent message without scanning the entire messages table. 

DROP TABLE IF EXISTS conversations; 

CREATE TABLE conversations (
    conversation_id INT AUTO_INCREMENT PRIMARY KEY, 
    user_1 INT NOT NULL, 
    user_2 INT NOT NULL, 
    last_message_id INT NULL, 
    last_message_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 
    UNIQUE KEY uq_user_pair (user_1, user_2),
    FOREIGN KEY (user_1) REFERENCES users(student_id) ON DELETE CASCADE, 
    FOREIGN KEY (user_2) REFERENCES users(student_id) ON DELETE CASCADE, 
    FOREIGN KEY (last_message_id) REFERENCES messages(message_id) ON DELETE SET NULL

);
