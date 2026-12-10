package com.pavan.employee_management.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;

@NotBlank(message = "Employee name is required")
@Size(max = 100, message = "Name cannot exceed 100 characters")
private String name;

@NotBlank(message = "Email is required")
@Email(message = "Please enter a valid email address")
@Size(max = 150, message = "Email cannot exceed 150 characters")
private String email;

@NotBlank(message = "Department is required")
private String department;

@NotBlank(message = "Designation is required")
private String designation;

@NotNull(message = "Salary is required")
@DecimalMin(value = "0.0", message = "Salary cannot be negative")
private Double salary;

@NotNull(message = "Joining date is required")
private LocalDate joiningDate;

@NotBlank(message = "Status is required")
@Pattern(
    regexp = "ACTIVE|INACTIVE|ON LEAVE",
    message = "Invalid employee status"
)
private String status = "ACTIVE";

private String photo;

@Pattern(
    regexp = "^[0-9]{10}$",
    message = "Please enter a valid 10-digit phone number"
)
private String phone;
    


    public Employee() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public Double getSalary() {
        return salary;
    }

    public void setSalary(Double salary) {
        this.salary = salary;
    }

    public LocalDate getJoiningDate() {
        return joiningDate;
    }

    public void setJoiningDate(LocalDate joiningDate) {
        this.joiningDate = joiningDate;
    }
    public String getStatus() {
    return status;
}

public void setStatus(String status) {
    this.status = status;
}
public String getPhoto() {
    return photo;
}

public void setPhoto(String photo) {
    this.photo = photo;
}
public String getPhone() {
    return phone;
}

public void setPhone(String phone) {
    this.phone = phone;
}
}
