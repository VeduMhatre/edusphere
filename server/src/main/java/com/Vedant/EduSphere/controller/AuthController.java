package com.Vedant.EduSphere.controller;

import com.Vedant.EduSphere.dto.LoginRequest;
import com.Vedant.EduSphere.dto.RegisterRequest;
import com.Vedant.EduSphere.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private AuthService service;

    public AuthController(AuthService service){
        this.service=service;
    }

    @PostMapping("/register")
    public String register(@RequestBody RegisterRequest r){
        return service.register(r.name(),r.email(),r.password());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest r){
        Map<String, String> result = service.login(r.email(),r.password());

        if(result == null){
            return ResponseEntity.status(401).body("Error: Invalid Email or Password");
        }
        return ResponseEntity.ok(result);
    }
}
