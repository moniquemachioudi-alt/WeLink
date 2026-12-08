-- Monique Machioudi
-- Yun Lei Lin

-- Preset people

INSERT IGNORE INTO users (student_id, school_email, password_hash) VALUES
  (111, 'me@mail.mcgill.ca', 'xxxx'),
  (222, 'a@mail.mcgill.ca', 'yyyy'),
  (333, 'b@mail.mcgill.ca', 'zzzz'),
  (444, 'c@mail.mcgill.ca', 'aaaa');

INSERT IGNORE INTO profile (student_id, firstname, lastname, program_major, program_minor) VALUES
  (111, 'Test', 'User', 'Computer Science', NULL),
  (222, 'Mia', 'J.', 'Joint Physics and Computer Science', 'Bioengineering'),
  (333, 'Thomas', 'G.', 'Computer Science', 'Bioengineering'),
  (444, 'Sam', 'K.', 'Mathematics', NULL);

-- 111 and 222 share hobbies 1 and 3, 333 shares hobby 1
INSERT IGNORE INTO student_hobbies (student_id, hobby_id) VALUES
  (111, 1), (111, 3),
  (222, 1), (222, 3),
  (333, 1);

-- 111 and 222 share a course in the SAME term; 333 is in a DIFFERENT term
INSERT IGNORE INTO student_courses (student_id, courses_id, season, year) VALUES
  (111, 6, 'Fall', 2026),
  (222, 6, 'Fall', 2026),
  (333, 6, 'Winter', 2026);