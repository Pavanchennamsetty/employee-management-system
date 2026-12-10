
import api from "./api";

const API_URL = "/api/employees";

// Fetch all employees
export const getAllEmployees = () => {
    return api.get(API_URL);
};

// Fetch employee by ID
export const getEmployeeById = (id) => {
    return api.get(`${API_URL}/${id}`);
};

// Add employee
export const addEmployee = (employee) => {
    return api.post(API_URL, employee);
};

// Update employee
export const updateEmployee = (id, employee) => {
    return api.put(`${API_URL}/${id}`, employee);
};

// Delete employee
export const deleteEmployee = (id) => {
    return api.delete(`${API_URL}/${id}`);
};

// Upload employee photo
export const uploadEmployeePhoto = (id, photo) => {
    const formData = new FormData();
    formData.append("photo", photo);

    return api.post(`${API_URL}/${id}/photo`, formData);
};

// Remove employee photo
export const removeEmployeePhoto = (id) => {
    return api.delete(`${API_URL}/${id}/photo`);
};
