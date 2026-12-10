
import api from "./api";

const API_URL = "/api/departments";

// Get all departments
export const getAllDepartments = () => {
    return api.get(API_URL);
};

// Add department
export const addDepartment = (department) => {
    return api.post(API_URL, department);
};

// Update department
export const updateDepartment = (id, department) => {
    return api.put(`${API_URL}/${id}`, department);
};

// Delete department
export const deleteDepartment = (id) => {
    return api.delete(`${API_URL}/${id}`);
};
