-- =============== THIS IS USED TO STORE EACH PERSONS INFO (ex. hobbies, classes, etc. ) ================

-- Monique Machioudi
-- Yun Lei Lin

-- i.e. designed for multiple people


-- Users Table for Login -- 
-- Table is incomplete 
CREATE TABLE users (
    student_id INT PRIMARY KEY NOT NULL,
    school_email VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Profile Table for profile and perhaps registration
CREATE TABLE profile (
    student_id INT PRIMARY KEY NOT NULL, 
    firstname VARCHAR(20) NOT NULL, 
    lastname VARCHAR(20) NOT NULL, 
    program_major VARCHAR(50), 
    program_minor VARCHAR(50), 
    instagram VARCHAR(255),
    linkedin VARCHAR(255),
    FOREIGN KEY (student_id) REFERENCES users(student_id) ON DELETE CASCADE
);



-- Hobbies Pick List -- 
CREATE TABLE hobbies (
  hobby_id INT PRIMARY KEY AUTO_INCREMENT,
  name     VARCHAR(50) NOT NULL UNIQUE
);

-- Link table: which student picked which hobby
CREATE TABLE student_hobbies (
  student_id INT NOT NULL,
  hobby_id   INT NOT NULL,
  PRIMARY KEY (student_id, hobby_id),
  FOREIGN KEY (student_id) REFERENCES users(student_id) ON DELETE CASCADE,
  FOREIGN KEY (hobby_id)   REFERENCES hobbies(hobby_id)
);

-- Courses Pick List -- 
CREATE TABLE courses (
    courses_id INT PRIMARY KEY AUTO_INCREMENT, 
    name VARCHAR(100) NOT NULL UNIQUE -- COMP 307
);

-- Link Table: which student picked which class 

CREATE TABLE student_courses (
    student_id INT NOT NULL, 
    courses_id INT NOT NULL, 
    season ENUM('Fall', 'Winter', 'Summer') NOT NULL, 
    year INT NOT NULL, -- i.e. 2026
    PRIMARY KEY (student_id,courses_id, season, year), 
    FOREIGN KEY (student_id) REFERENCES users(student_id) ON DELETE CASCADE, 
    FOREIGN KEY (courses_id) REFERENCES courses(courses_id)
);


CREATE TABLE friends (
  sender_id INT NOT NULL, 
  receiver_id INT NOT NULL, 
  status ENUM('Pending', 'Accepted', 'Dismissed', 'Declined') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, 
  PRIMARY KEY (sender_id, receiver_id), 
  FOREIGN KEY (sender_id) REFERENCES users(student_id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(student_id) ON DELETE CASCADE, 
  CHECK (sender_id <> receiver_id)
);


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

