package com.Vedant.EduSphere.dto;

import java.math.BigDecimal;

public record MyEnrollmentResponse(
        Long enrollmentId,
        Long courseId,
        String courseCode,
        String courseName,
        String courseInstructor,
        Integer duration,
        BigDecimal fees,
        String courseStatus,
        String status,
        String enrolledAt) {
}
