package com.Vedant.EduSphere.controller;

import com.Vedant.EduSphere.dto.CourseStudentResponse;
import com.Vedant.EduSphere.dto.MyEnrollmentResponse;
import com.Vedant.EduSphere.service.CourseService;
import com.Vedant.EduSphere.service.EnrollmentService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/enrollments")
public class EnrollmentController {

    private EnrollmentService service;

    public EnrollmentController(EnrollmentService service){
        this.service=service;
    }

    @PostMapping("/enroll/{courseId}")
    public String enroll(@PathVariable Long courseId, Authentication auth){
        return service.enroll(auth.getName(), courseId);
    }

    @GetMapping("/my")
    public List<MyEnrollmentResponse> myCourses(Authentication auth){
        return service.myCourse(auth.getName());
    }

    @GetMapping("/course/{courseId}")
    public List<CourseStudentResponse> courseStudents(@PathVariable Long courseId){
        return service.courseStudents(courseId);
    }

    @DeleteMapping("/{id}")
    public String cancel(@PathVariable Long id, Authentication auth){
        return service.cancel(auth.getName(), id);
    }

}
