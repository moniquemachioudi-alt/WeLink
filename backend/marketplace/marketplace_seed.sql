-- DEV ONLY: sample listings (coordinates are approximate, hard-coded so the seed works offline).
-- Needs the users 111-444 from dev_seed.sql.
INSERT INTO listings (seller_id, title, description, price, category, postal_code, location_text, contact_info, latitude, longitude, lease_start, lease_end, bedrooms) VALUES
  (222, 'COMP 307 textbook', 'Web programming textbook, barely used.', 25.00, 'Class material', 'H3A 0G4', 'McGill campus', 'a@mail.mcgill.ca', 45.504800, -73.577200, NULL, NULL, NULL),
  (222, 'Desk lamp', 'Works perfectly, LED.', 8.00, 'Electronics', 'H2T 1S6', 'Plateau', '(514) 555-0142', 45.520000, -73.580000, NULL, NULL, NULL),
  (333, 'IKEA desk', 'White desk, 120cm. Pickup only.', 40.00, 'Furniture', 'H3C 0J7', 'Griffintown', 'b@mail.mcgill.ca · 514-555-0198', 45.493000, -73.560000, NULL, NULL, NULL),
  (333, 'Sublet: 1 bedroom near campus', 'Jan to Apr sublet, furnished, utilities included.', 950.00, 'Housing', 'H2X 1Y4', 'Milton-Parc', 'b@mail.mcgill.ca', 45.510000, -73.575000, '2027-01-01', '2027-04-30', 1),
  (444, 'Calculator TI-84', 'Allowed on exams.', 30.00, 'Electronics', 'H3A 0G4', 'McGill campus', '514-555-0177', 45.504800, -73.577200, NULL, NULL, NULL),
  (111, 'Mini fridge', 'Small fridge, great for a dorm.', 60.00, 'Furniture', 'H2T 1S6', 'Plateau', 'me@mail.mcgill.ca', 45.522000, -73.582000, NULL, NULL, NULL);

-- the fake dev student (111) is "at McGill" so distance_km works right away
INSERT IGNORE INTO student_locations (student_id, latitude, longitude, postal_code, source) VALUES
  (111, 45.504800, -73.577200, 'H3A 0G4', 'postal_code');
