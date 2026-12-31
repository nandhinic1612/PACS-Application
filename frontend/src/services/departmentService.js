import { apiRequest } from "../config/apiConfig.js";

// CREATE DEPARTMENT
export function saveDepartment(data) {
    return apiRequest("/saveDepartment", "POST", data);
}

// GET ALL DEPARTMENTS
export function getAllDepartments() {
    return apiRequest("/getAllDepartments", "GET");
}

// GET DEPARTMENT BY ID
export function getDepartmentById(id) {
    return apiRequest(`/getDepartmentById/${id}`, "GET");
}

// UPDATE DEPARTMENT
export function updateDepartment(id, data) {
    return apiRequest(`/updateDepartment/${id}`, "PUT", data);
}

// DELETE DEPARTMENT
export function deactivateDepartment(id) {
    return apiRequest(`/deactivateDepartment/${id}`, "DELETE");
}