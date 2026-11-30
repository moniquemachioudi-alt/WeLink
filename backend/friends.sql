
CREATE TABLE friends (
  sender_id iNT NOT NULL, 
  receiver_id INT NOT NULL, 
  status ENUM ('Pending', 'Accepted','Dismissed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
  PRIMARY KEY (sender_id, receiver_id), 
  FOREIGN KEY (sender_id) REFERENCES users(student_id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(student_id) ON DELETE CASCADE, 
  CHECK (sender_id <> receiver_id)
);
