package com.studenthub.jpaadvanced.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

/**
 * Student entity demonstrating One-to-One (Address), Many-to-One (Department),
 * and Many-to-Many (Courses) relationships without JSON recursion.
 */
@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "student_name", nullable = false, length = 120)
    private String studentName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false)
    private Double marks;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "address_id", referencedColumnName = "address_id")
    @JsonManagedReference
    private Address address;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    @JsonIgnoreProperties("students")
    private Department department;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "student_courses",
            joinColumns = @JoinColumn(name = "student_id"),
            inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    @JsonIgnoreProperties("enrolledStudents")
    private Set<Course> courses = new HashSet<>();

    public Student() {
    }

    public Student(String studentName, String email, Double marks, Address address, Department department) {
        this.studentName = studentName;
        this.email = email;
        this.marks = marks;
        setAddress(address);
        this.department = department;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }

    public Address getAddress() {
        return address;
    }

    public void setAddress(Address address) {
        this.address = address;
        if (address != null) {
            address.setStudent(this);
        }
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }

    public Set<Course> getCourses() {
        return courses;
    }

    public void setCourses(Set<Course> courses) {
        replaceCourses(courses);
    }

    /**
     * Adds a course and keeps the inverse Course.enrolledStudents collection synchronized in memory.
     */
    public void addCourse(Course course) {
        if (course == null) {
            return;
        }
        this.courses.add(course);
        course.getEnrolledStudents().add(this);
    }

    /**
     * Removes a course and keeps the inverse Course.enrolledStudents collection synchronized in memory.
     */
    public void removeCourse(Course course) {
        if (course == null) {
            return;
        }
        this.courses.remove(course);
        course.getEnrolledStudents().remove(this);
    }

    /**
     * Clears all course associations from both sides without cascading deletes to Course records.
     */
    public void clearCourses() {
        for (Course course : new HashSet<>(this.courses)) {
            removeCourse(course);
        }
    }

    /**
     * Replaces current course associations while maintaining bidirectional consistency.
     */
    public void replaceCourses(Set<Course> updatedCourses) {
        clearCourses();
        if (updatedCourses != null) {
            for (Course course : updatedCourses) {
                addCourse(course);
            }
        }
    }
}
