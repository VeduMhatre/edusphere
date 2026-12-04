package com.Vedant.EduSphere.dto;

public record CourseStudentResponse(
        Long enrollmentId,
        String studentName,
        String studentEmail,
        String status,
        String enrolledAt) {
}
