<?php

INSERT IGNORE INTO users (student_id, school_email) VALUES
  (222, 'a@mail.mcgill.ca'), (333, 'b@mail.mcgill.ca'), (444, 'c@mail.mcgill.ca');

// -- shares hobbies 1 and 3 with student 111 (if you still have those picks)
INSERT IGNORE INTO student_hobbies (student_id, hobby_id) VALUES (222,1),(222,3),(333,1);

//-- 222 shares a course in the SAME term, 333 in a DIFFERENT term
INSERT IGNORE INTO student_courses (student_id, courses_id, season, year) VALUES
  (222, 6, 'Fall', 2026), (333, 6, 'Winter', 2026);
?>