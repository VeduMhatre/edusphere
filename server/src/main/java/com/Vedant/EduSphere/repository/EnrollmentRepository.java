package com.Vedant.EduSphere.repository;

import com.Vedant.EduSphere.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    boolean existsByCourseId(Long CourseId);

    List<Enrollment> findByStudentEmailOrderByEnrolledAtDesc(String email);
    List<Enrollment> findByCourseId(Long courseId);

}
