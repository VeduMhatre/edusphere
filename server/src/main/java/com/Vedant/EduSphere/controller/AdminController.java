package com.Vedant.EduSphere.controller;

import com.Vedant.EduSphere.dto.CreateUserRequest;
import com.Vedant.EduSphere.service.AuthService;
import com.Vedant.EduSphere.entity.Role;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")

public class AdminController {

    private AuthService service;

    public AdminController(AuthService service){
        this.service=service;
    }

    @PostMapping("/users")
    public String createUser(@RequestBody CreateUserRequest r){
        return service.createUser(r.name(),r.email(),r.password(),Role.TEACHER);
    }
}

