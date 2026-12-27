-- Create StudentHub primary database and dedicated non-root user (optional)
CREATE DATABASE IF NOT EXISTS studentdb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE studentdb;

CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT NOT NULL AUTO_INCREMENT,
    student_name VARCHAR(120) NOT NULL,
    department VARCHAR(80) NOT NULL,
    email VARCHAR(150) NOT NULL,
    marks DOUBLE NOT NULL,
    PRIMARY KEY (student_id),
    UNIQUE KEY uk_students_email (email)
);
