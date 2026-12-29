# EduSphere

A role-based course management application for admins, teachers and students, built with Spring Boot.

Live: http://54.66.239.96

## Features

- Three roles: admin, teacher and student
- Only admins and teachers can add, update or delete courses
- Students can view courses
- Unique course codes, so no duplicate courses
- Status validation to stop invalid data
- Login with JWT authentication
- Passwords stored with BCrypt hashing

## Tech Stack

- Backend: Java, Spring Boot, Spring MVC, Spring Data JPA, Spring Security
- Authentication: JWT, BCrypt
- Database: MySQL
- Frontend: HTML, CSS, JavaScript
- Deployment: AWS EC2, Amazon RDS

## Getting Started

### Requirements

- Java 17 or later
- Maven
- MySQL

### Run locally

1. Clone the repository

   ```
   git clone https://github.com/VeduMhatre/edusphere.git
   cd edusphere
   ```

2. Create a MySQL database

   ```
   CREATE DATABASE edusphere;
   ```

3. Set your database details in `src/main/resources/application.properties`

   ```
   spring.datasource.url=jdbc:mysql://localhost:3306/edusphere
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   spring.jpa.hibernate.ddl-auto=update
   ```

4. Run the application

   ```
   mvn spring-boot:run
   ```

5. Open http://localhost:8080

## Deployment

The application runs on an AWS EC2 instance and connects to a MySQL database on Amazon RDS.

## Author

Vedant Mhatre

- GitHub: https://github.com/VeduMhatre
- LinkedIn: https://www.linkedin.com/in/vedant-mhatre-dev26/
- Email: vedantmhatre408@gmail.com
