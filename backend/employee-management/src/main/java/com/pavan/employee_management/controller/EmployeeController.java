package com.pavan.employee_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pavan.employee_management.entity.Employee;
import com.pavan.employee_management.service.EmployeeService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import java.io.InputStream;
import java.util.Arrays;
import jakarta.validation.Valid;

import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Get all employees
    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeService.getAllEmployees();
    }

    // Get employee by ID
    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        Employee employee = employeeService.getEmployeeById(id);

        if (employee == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(employee);
    }

    // Add employee
    @PostMapping
    public ResponseEntity<Employee> addEmployee(@Valid @RequestBody Employee employee) {
        Employee savedEmployee = employeeService.saveEmployee(employee);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedEmployee);
    }

    
// Update employee
@PutMapping("/{id}")
public ResponseEntity<Employee> updateEmployee(
        @PathVariable Long id,
        @Valid @RequestBody Employee employee) {

    Employee existingEmployee =
            employeeService.getEmployeeById(id);

    if (existingEmployee == null) {
        return ResponseEntity.notFound().build();
    }

    existingEmployee.setName(employee.getName());
    existingEmployee.setEmail(employee.getEmail());
    existingEmployee.setPhone(employee.getPhone());
    existingEmployee.setDepartment(employee.getDepartment());
    existingEmployee.setDesignation(employee.getDesignation());
    existingEmployee.setSalary(employee.getSalary());
    existingEmployee.setJoiningDate(employee.getJoiningDate());
    existingEmployee.setStatus(employee.getStatus());

    // Save updated employee only once
    Employee updatedEmployee =
            employeeService.saveEmployee(existingEmployee);

    return ResponseEntity.ok(updatedEmployee);
}

// Upload employee photo
@PostMapping("/{id}/photo")
public ResponseEntity<?> uploadEmployeePhoto(
        @PathVariable Long id,
        @RequestParam("photo") MultipartFile photo) {

    try {
        Employee employee = employeeService.getEmployeeById(id);

        if (employee == null) {
            return ResponseEntity.notFound().build();
        }

        if (photo.isEmpty()) {
            return ResponseEntity.badRequest().body("Please select a photo.");
        }
        // Maximum photo size: 2 MB
        if (photo.getSize() > 2 * 1024 * 1024) {
            return ResponseEntity.badRequest()
                   .body("Photo size must not exceed 2 MB.");
        }

        String contentType = photo.getContentType();

        if (contentType == null ||
        !contentType.matches("image/(jpeg|png|webp)")) {
    return ResponseEntity.badRequest()
            .body("Only JPG, PNG and WEBP images are allowed.");
}

// Validate actual image file signature
byte[] fileHeader = new byte[12];

try (InputStream inputStream = photo.getInputStream()) {
    int bytesRead = inputStream.read(fileHeader);

    boolean validJpeg = bytesRead >= 3 &&
            (fileHeader[0] & 0xFF) == 0xFF &&
            (fileHeader[1] & 0xFF) == 0xD8 &&
            (fileHeader[2] & 0xFF) == 0xFF;

    boolean validPng = bytesRead >= 8 &&
            Arrays.equals(
                    Arrays.copyOf(fileHeader, 8),
                    new byte[]{
                            (byte) 0x89, 0x50, 0x4E, 0x47,
                            0x0D, 0x0A, 0x1A, 0x0A
                    }
            );

    boolean validWebp = bytesRead >= 12 &&
            new String(fileHeader, 0, 4,
                    java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF") &&
            new String(fileHeader, 8, 4,
                    java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP");

    boolean validImage =
            (contentType.equals("image/jpeg") && validJpeg) ||
            (contentType.equals("image/png") && validPng) ||
            (contentType.equals("image/webp") && validWebp);

    if (!validImage) {
        return ResponseEntity.badRequest()
                .body("Invalid image file. Please upload a genuine JPG, PNG or WEBP image.");
    }
}

        String extension;

        if (contentType.equals("image/jpeg")) {
            extension = ".jpg";
        } else if (contentType.equals("image/png")) {
            extension = ".png";
        } else {
            extension = ".webp";
        }

        String fileName = UUID.randomUUID() + extension;

        Path uploadPath = Paths.get("uploads", "employees")
                .toAbsolutePath();

        Files.createDirectories(uploadPath);

        Path filePath = uploadPath.resolve(fileName);

        Files.copy(photo.getInputStream(), filePath);

        // Delete previous employee photo
        if (employee.getPhoto() != null && !employee.getPhoto().isEmpty()) {
            Path oldPhotoPath = uploadPath.resolve(employee.getPhoto());
            Files.deleteIfExists(oldPhotoPath);
        }

        // Save new photo name
        employee.setPhoto(fileName);

        Employee updatedEmployee =
                employeeService.saveEmployee(employee);

        return ResponseEntity.ok(updatedEmployee);

    } catch (IOException e) {
        return ResponseEntity.internalServerError()
                .body("Unable to upload employee photo.");
    }
}
// Remove employee photo
@DeleteMapping("/{id}/photo")
public ResponseEntity<?> removeEmployeePhoto(@PathVariable Long id) {

    Employee employee = employeeService.getEmployeeById(id);

    if (employee == null) {
        return ResponseEntity.notFound().build();
    }

    if (employee.getPhoto() != null && !employee.getPhoto().isEmpty()) {

        Path photoPath = Paths.get("uploads", "employees")
                .toAbsolutePath()
                .resolve(employee.getPhoto());

        try {
            Files.deleteIfExists(photoPath);
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body("Unable to remove employee photo.");
        }

        employee.setPhoto(null);
        employeeService.saveEmployee(employee);
    }

    return ResponseEntity.ok(employee);
}

    // Delete employee
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        Employee existingEmployee = employeeService.getEmployeeById(id);

        if (existingEmployee == null) {
            return ResponseEntity.notFound().build();
        }

        employeeService.deleteEmployee(id);

        return ResponseEntity.noContent().build();
    }
}