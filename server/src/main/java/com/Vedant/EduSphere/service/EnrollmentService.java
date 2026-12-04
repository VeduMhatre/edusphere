package com.Vedant.EduSphere.service;

import org.springframework.stereotype.Service;
import com.Vedant.EduSphere.dto.CourseStudentResponse;
import com.Vedant.EduSphere.dto.MyEnrollmentResponse;
import com.Vedant.EduSphere.entity.Enrollment;
import com.Vedant.EduSphere.entity.Course;
import com.Vedant.EduSphere.entity.Role;
import com.Vedant.EduSphere.entity.User;
import com.Vedant.EduSphere.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import javax.swing.text.html.Option;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class EnrollmentService {

    private EnrollmentRepository repo;
    private UserRepository userRepo;
    private CourseRepository courseRepo;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    public EnrollmentService(EnrollmentRepository repo, UserRepository userRepo, CourseRepository courseRepo){
        this.repo=repo;
        this.userRepo=userRepo;
        this.courseRepo=courseRepo;
    }

    private String formatDate(LocalDateTime d){
        return d == null ? "" : d.format(FMT);
    }

    public String enroll(String email, Long courseId){
        Optional<User> found = userRepo.findByEmail(email);
        if(found.isEmpty()){
            return "Error: User not Found";
        }
        User student = found.get();
        if(student.getRole() != Role.STUDENT){
            return "Error: Only students can enroll!";
        }

        Optional<Course> courseFound = courseRepo.findById(courseId);
        if(courseFound.isEmpty()){
            return "Error: Course not Found";
        }
        Course course  = courseFound.get();
        if(!"Active".equals(course.getStatus()) && !"Upcoming".equals(course.getStatus())){
            return "Error: Enrollment is open only for Active and Upcoming courses!";
        }

        if(repo.existsByStudentIdAndCourseId(student.getId(),course.getId())){
            return "Error: You are already enrolled in this course!";
        }

        Enrollment e = new Enrollment();
        e.setStudent(student);
        e.setCourse(course);
        e.setStatus((course.getFees() == null || course.getFees().compareTo(BigDecimal.ZERO) <= 0) ? "CONFIRMED" : "PENDING");
        e.setEnrolledAt(LocalDateTime.now());

        try {
            repo.save(e);
            return "CONFIRMED".equals(e.getStatus()) ? "Enrolled successfully" : "Enrolled successfully. Payment is pending";
        } catch (DataIntegrityViolationException ex) {
            return "Error: You are already enrolled in this course!";
        } catch (Exception ex) {
            return "Error: Could not enroll";
        }
    }

    public List<MyEnrollmentResponse> myCourse(String email){
        List<MyEnrollmentResponse> list = new ArrayList<>();
        for(Enrollment e: repo.findByStudentEmailOrderByEnrolledAtDesc(email)){
            Course c = e.getCourse();
            list.add(new MyEnrollmentResponse(
                    e.getId(),
                    c.getId(),
                    c.getCourseCode(),
                    c.getCourseName(),
                    c.getCourseInstructor(),
                    c.getDuration(),
                    c.getFees(),
                    c.getStatus(),
                    e.getStatus(),
                    formatDate(e.getEnrolledAt())));
        }
        return list;
    }

    public List<CourseStudentResponse> courseStudents(Long courseId){
        List<CourseStudentResponse> list= new ArrayList<>();
        for(Enrollment e: repo.findByCourseId(courseId)){
            User s =e.getStudent();
            list.add(new CourseStudentResponse(
                    e.getId(),
                    s.getName(),
                    s.getEmail(),
                    e.getStatus(),
                    formatDate(e.getEnrolledAt())));
        }
        return list;
    }

    public String cancel(String email, Long enrollmentId){
        Optional<Enrollment> found =  repo.findById(enrollmentId);
        if(found.isEmpty() || !found.get().getStudent().getEmail().equals(email)){
            return "Error: Enrollment not Found";
        }
        Enrollment e = found.get();
        if("CONFIRMED".equals(e.getStatus())
            && e.getCourse().getFees() != null
            && e.getCourse().getFees().compareTo(BigDecimal.ZERO) > 0) {
                return "Error: A paid enrollment cannot be cancelled!";
        }
        repo.deleteById(enrollmentId);
        return "Enrollment  Cancelled";
    }
}
