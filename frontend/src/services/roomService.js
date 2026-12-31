import { apiRequest } from "../config/apiConfig.js";

export function saveRoom(data) {
    return apiRequest("/saveRoom", "POST", data);
}

export function getAllRooms() {
    return apiRequest("/getAllRooms", "GET");
}

export function getRoomById(id) {
    return apiRequest(`/getRoomById/${id}`, "GET");
}

export function updateRoom(id, data) {
    return apiRequest(`/updateRoom/${id}`, "PUT", data);
}

export function deactivateRoom(id) {
    return apiRequest(`/deactivateRoom/${id}`, "DELETE");
}