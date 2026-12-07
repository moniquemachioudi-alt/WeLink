-- =============== MARKETPLACE TABLES (run after database.sql) ================
-- Listings cover items AND apartment leases (category 'Housing').
-- For Housing: price = monthly rent, lease_start/lease_end/bedrooms are optional extras.

CREATE TABLE IF NOT EXISTS listings (
  listing_id    INT PRIMARY KEY AUTO_INCREMENT,
  seller_id     INT NOT NULL,
  title         VARCHAR(100) NOT NULL,
  description   TEXT,
  price         DECIMAL(10,2) NOT NULL DEFAULT 0,
  category      ENUM('Class material', 'Electronics', 'Housing', 'Furniture') NOT NULL,
  postal_code   CHAR(7) NOT NULL,             -- 'H3A 0G4' (required when creating a listing)
  location_text VARCHAR(100),                 -- optional label, e.g. 'Plateau'
  contact_info  VARCHAR(150) NOT NULL,        -- seller's phone number or email for out-of-app contact
  latitude      DECIMAL(9,6) NULL,            -- filled by the server from postal_code (map pins)
  longitude     DECIMAL(9,6) NULL,
  image_path    VARCHAR(255) NULL,            -- relative path, e.g. uploads/listings/abc.jpg
  lease_start   DATE NULL,
  lease_end     DATE NULL,
  bedrooms      TINYINT NULL,
  status        ENUM('Active', 'Sold', 'Removed') NOT NULL DEFAULT 'Active',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES users(student_id) ON DELETE CASCADE,
  INDEX idx_listings_browse (status, category, created_at)
);

-- "Save for later" (a student bookmarks a listing)
CREATE TABLE IF NOT EXISTS saved_listings (
  student_id INT NOT NULL,
  listing_id INT NOT NULL,
  saved_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, listing_id),
  FOREIGN KEY (student_id) REFERENCES users(student_id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id) REFERENCES listings(listing_id) ON DELETE CASCADE
);

-- Where each student is (private: only used to compute distances, never returned to other students).
-- source: browser = GPS/Wi-Fi from the browser, postal_code = typed in, ip = guessed from IP address
CREATE TABLE IF NOT EXISTS student_locations (
  student_id  INT PRIMARY KEY,
  latitude    DECIMAL(9,6) NOT NULL,
  longitude   DECIMAL(9,6) NOT NULL,
  postal_code CHAR(7) NULL,
  source      ENUM('browser', 'postal_code', 'ip') NOT NULL,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(student_id) ON DELETE CASCADE
);

-- Cache so each postal code is only geocoded once (saves API quota)
CREATE TABLE IF NOT EXISTS postal_code_cache (
  postal_code CHAR(7) PRIMARY KEY,
  latitude    DECIMAL(9,6) NOT NULL,
  longitude   DECIMAL(9,6) NOT NULL,
  provider    VARCHAR(20) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
