package com.studenthub.jpaadvanced.repository;

import com.studenthub.jpaadvanced.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Page<Student> findByDepartment_DepartmentNameIgnoreCase(String departmentName, Pageable pageable);

    List<Student> findByDepartment_DepartmentId(Long departmentId);

    @Query("SELECT s FROM Student s WHERE s.marks >= :minMarks ORDER BY s.marks DESC")
    List<Student> findTopPerformers(@Param("minMarks") Double minMarks);

    @Query("SELECT s FROM Student s JOIN s.courses c WHERE UPPER(c.courseCode) = UPPER(:courseCode)")
    List<Student> findStudentsByCourseCode(@Param("courseCode") String courseCode);

    @Query("SELECT s.department.departmentName, COUNT(s), AVG(s.marks) " +
           "FROM Student s GROUP BY s.department.departmentName ORDER BY s.department.departmentName")
    List<Object[]> findDepartmentMarksSummary();
}
