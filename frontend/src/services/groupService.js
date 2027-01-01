import { apiRequest } from "../config/apiConfig.js";

// CREATE GROUP
export function saveGroup(data) {
    return apiRequest("/saveGroup", "POST", data);
}

// GET ALL GROUPS
export function getAllGroups() {
    return apiRequest("/getAllGroups", "GET");
}

// GET GROUP BY ID
export function getGroupById(id) {
    return apiRequest(`/getGroupById/${id}`, "GET");
}

// UPDATE GROUP
export function updateGroup(id, data) {
    return apiRequest(`/updateGroup/${id}`, "PUT", data);
}

// DEACTIVATE GROUP
export function deactivateGroup(id) {
    return apiRequest(`/deactivateGroup/${id}`, "DELETE");
}