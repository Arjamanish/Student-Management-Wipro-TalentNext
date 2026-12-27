USE studentdb;

INSERT INTO students (student_name, department, email, marks)
VALUES
  ('Aarav Kulkarni', 'Computer Science', 'aarav.kulkarni@studenthub.edu', 88.5),
  ('Meera Nair', 'Information Technology', 'meera.nair@studenthub.edu', 92.0),
  ('Rohan Deshmukh', 'Electronics', 'rohan.deshmukh@studenthub.edu', 76.0),
  ('Sneha Chatterjee', 'Computer Science', 'sneha.chatterjee@studenthub.edu', 84.5),
  ('Vikram Iyer', 'Mechanical', 'vikram.iyer@studenthub.edu', 71.5)
ON DUPLICATE KEY UPDATE
  student_name = VALUES(student_name),
  department = VALUES(department),
  marks = VALUES(marks);
