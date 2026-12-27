USE studentdb;

SHOW TABLES;
DESCRIBE students;
SELECT student_id, student_name, department, email, marks FROM students ORDER BY student_id;
SELECT department, COUNT(*) AS student_count, ROUND(AVG(marks), 2) AS avg_marks
FROM students
GROUP BY department;
