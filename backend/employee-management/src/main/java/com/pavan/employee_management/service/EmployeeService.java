package com.pavan.employee_management.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.pavan.employee_management.entity.Employee;
import com.pavan.employee_management.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    // Constructor injection
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // Get all employees
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get employee by ID
    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id).orElse(null);
    }

    // Add or update employee with duplicate email protection
public Employee saveEmployee(Employee employee) {

    String email = employee.getEmail().trim();

    if (employee.getId() == null) {

        // Check duplicate email while adding
        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An employee with this email already exists."
            );
        }

    } else {

        // Check duplicate email while editing
        if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(
                email, employee.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An employee with this email already exists."
            );
        }
    }

    employee.setEmail(email);

    return employeeRepository.save(employee);
}

    // Delete employee
    public void deleteEmployee(Long id) {
        employeeRepository.deleteById(id);
    }
    
}