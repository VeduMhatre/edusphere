package com.Vedant.EduSphere.service;

import com.Vedant.EduSphere.entity.Role;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitalizer implements CommandLineRunner {

    private AuthService authService;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    public DataInitalizer(AuthService authService){
        this.authService=authService;
    }

    @Override
    public void run(String... args) throws Exception {
        authService.createUser("Admin",adminEmail,adminPassword,Role.ADMIN);
    }
}
