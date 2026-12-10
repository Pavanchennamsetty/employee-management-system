package com.pavan.employee_management.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.pavan.employee_management.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Check whether an email already exists
    boolean existsByEmailIgnoreCase(String email);

    // Check duplicate email while excluding the current employee
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

}