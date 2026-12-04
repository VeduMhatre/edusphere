package com.Vedant.EduSphere.entity;

import jakarta.persistence.*;
import org.springframework.cglib.core.Local;

import java.time.LocalDateTime;

@Entity
@Table(name="enrollments", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name="student_id")
    private User student;

    @ManyToOne(optional = false)
    @JoinColumn(name="course_id")
    private Course course;

    private String status;

    private LocalDateTime enrolledAt;

    public Enrollment(){}

    public Long getId(){return id;}
    public User getStudent(){return student;}
    public Course getCourse(){return course;}
    public String getStatus(){return status;}
    public LocalDateTime getEnrolledAt(){return enrolledAt;}

    public void setId(Long id){this.id=id;}
    public void setStudent(User student){this.student=student;}
    public void setCourse(Course course){this.course=course;}
    public void setStatus(String status){this.status=status;}
    public void setEnrolledAt(LocalDateTime enrolledAt){this.enrolledAt=enrolledAt;}


}
