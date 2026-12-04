package com.Vedant.EduSphere.service;

import com.Vedant.EduSphere.entity.Role;
import com.Vedant.EduSphere.entity.User;
import com.Vedant.EduSphere.repository.UserRepository;
import com.Vedant.EduSphere.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@Service
public class AuthService {

    private UserRepository repo;
    private PasswordEncoder encoder;
    private JwtUtil jwtUtil;

    public AuthService(UserRepository repo, PasswordEncoder encoder,JwtUtil jwtUtil){
        this.repo=repo;
        this.encoder=encoder;
        this.jwtUtil=jwtUtil;
    }
    public String register(String name, String email, String password){
        return createUser(name,email,password,Role.STUDENT);
    }

    public String createUser(String name, String email, String password, Role role){
        if(name == null || name.trim().isEmpty()){
            return "Error: Name should not be empty!";
        }
        if(email == null || !email.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")){
            return "Error: Enter Valid Email";
        }
        if(password == null || password.length() < 6){
            return "Error: Password must be at least 6 characters!";
        }

        String cleanEmail = email.trim().toLowerCase();

        if(repo.existsByEmail(cleanEmail)){
            return "Error: Email already registered!";
        }
        User u = new User();
        u.setName(name.trim());
        u.setEmail(cleanEmail);
        u.setPassword(encoder.encode(password));
        u.setRole(role);

        try{
            repo.save(u);
            return "Registered successfully";
        } catch (Exception e) {
            return "Error: Could not Create User";
        }
    }
    public Map<String, String> login(String email, String password){
        if(email == null || password == null){
            return null;
        }
        Optional<User> found = repo.findByEmail(email.trim().toLowerCase());

        if(found.isEmpty() || !encoder.matches(password, found.get().getPassword())){
            return null;
        }

        User u = found.get();
        Map<String, String> result = new HashMap<>();
        result.put("token", jwtUtil.generateToken(u.getEmail(), u.getRole().name()));
        result.put("role", u.getRole().name());
        result.put("name", u.getName());
        return result;
    }
}
