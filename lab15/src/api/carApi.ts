import axios from "axios";
import type { Car, CarInput, Owner, UserSession } from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/api`
    : "/api",
});

function auth(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function login(username: string, password: string): Promise<UserSession> {
  const response = await api.post<UserSession>("/auth/login", { username, password });
  return response.data;
}

export async function getCars(token: string): Promise<Car[]> {
  const response = await api.get<Car[]>("/cars", auth(token));
  return response.data;
}

export async function getOwners(token: string): Promise<Owner[]> {
  const response = await api.get<Owner[]>("/owners", auth(token));
  return response.data;
}

export async function addCar(token: string, car: CarInput): Promise<{ id: number }> {
  const response = await api.post<{ id: number }>("/cars", car, auth(token));
  return response.data;
}

export async function updateCar(token: string, id: number, car: CarInput): Promise<{ updated: boolean }> {
  const response = await api.put<{ updated: boolean }>(`/cars/${id}`, car, auth(token));
  return response.data;
}

export async function deleteCar(token: string, id: number): Promise<{ deleted: boolean }> {
  const response = await api.delete<{ deleted: boolean }>(`/cars/${id}`, auth(token));
  return response.data;
}

export function getApiError(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || error.message;
  }
  return error instanceof Error ? error.message : "The request failed.";
}
