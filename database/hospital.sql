CREATE DATABASE IF NOT EXISTS hospital_optimization;
USE hospital_optimization;

CREATE TABLE IF NOT EXISTS hospitals (
  hospital_id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_name VARCHAR(128) NOT NULL,
  location VARCHAR(128) NOT NULL,
  total_icu_beds INT NOT NULL DEFAULT 0,
  available_icu_beds INT NOT NULL DEFAULT 0,
  ventilators INT NOT NULL DEFAULT 0,
  doctors_available INT NOT NULL DEFAULT 0,
  emergency_status VARCHAR(32) NOT NULL DEFAULT 'Available',
  latitude DECIMAL(10,6) NOT NULL,
  longitude DECIMAL(10,6) NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_name VARCHAR(128) NOT NULL,
  severity VARCHAR(32) NOT NULL,
  location VARCHAR(128) NOT NULL,
  icu_required BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_hospital VARCHAR(128)
);

INSERT INTO hospitals (hospital_name, location, total_icu_beds, available_icu_beds, ventilators, doctors_available, emergency_status, latitude, longitude)
VALUES
  ('CMNR Central', 'Sector 9', 18, 8, 12, 22, 'Available', 17.442600, 78.349000),
  ('CMNR East Wing', 'East Hospital Zone', 12, 4, 8, 16, 'Critical', 17.452600, 78.362100),
  ('CMNR South Care', 'South Block', 8, 0, 6, 10, 'Full', 17.430000, 78.341000),
  ('CMNR Quantum Health', 'Tech Park', 14, 6, 10, 18, 'Available', 17.460100, 78.330200);
