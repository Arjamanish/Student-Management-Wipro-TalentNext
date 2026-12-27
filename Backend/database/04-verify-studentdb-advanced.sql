-- Verify Module 3 (studentdb_advanced) schema and relationships in MySQL
CREATE DATABASE IF NOT EXISTS studentdb_advanced
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE studentdb_advanced;

SHOW TABLES;

SELECT s.student_id, s.student_name, s.email, s.marks,
       d.department_code, d.department_name,
       a.street, a.city, a.state, a.postal_code
FROM students s
LEFT JOIN departments d ON s.department_id = d.department_id
LEFT JOIN addresses a ON s.address_id = a.address_id
ORDER BY s.student_id;

SELECT s.student_name, c.course_code, c.course_title
FROM student_courses sc
JOIN students s ON sc.student_id = s.student_id
JOIN courses c ON sc.course_id = c.course_id
ORDER BY s.student_id, c.course_code;
