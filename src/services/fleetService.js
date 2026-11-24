import { apiRequest } from "../api/api";

export function getTrucks(token) {
  return apiRequest("/api/camions", { token });
}

export function getTruckCount(token) {
  return apiRequest("/api/camions/count", { token });
}

export function createTruck(truck, token) {
  return apiRequest("/api/camions", { method: "POST", token, body: JSON.stringify(truck) });
}

export function updateTruck(id, truck, token) {
  return apiRequest(`/api/camions/${id}`, { method: "PUT", token, body: JSON.stringify(truck) });
}

export function deleteTruck(id, token) {
  return apiRequest(`/api/camions/${id}`, { method: "DELETE", token });
}

export function getTrips(token) {
  return apiRequest("/api/trajets", { token });
}

export function getMyTrips(token) {
  return apiRequest("/api/trajets/mes-trajets", { token });
}

export function getMaintenances(token) {
  return apiRequest("/api/maintenances", { token });
}
