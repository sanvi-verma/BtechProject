import axios from "axios";
import type { AuthResponse, PredictResult, ResultDetail, ResultSummary, User } from "@/types/api";
import { mocks } from "@/services/mocks";
import { useAuthStore } from "@/store/auth";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const USE_MOCKS = (import.meta.env.VITE_USE_MOCKS ?? "true") === "true";

const http = axios.create({ baseURL });

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function signup(body: { name: string; email: string; password: string }): Promise<AuthResponse> {
  if (USE_MOCKS) return mocks.signup(body);
  const { data } = await http.post<AuthResponse>("/auth/signup", body);
  return data;
}

export async function login(body: { email: string; password: string }): Promise<AuthResponse> {
  if (USE_MOCKS) return mocks.login(body);
  const { data } = await http.post<AuthResponse>("/auth/login", body);
  return data;
}

export async function me(): Promise<User> {
  if (USE_MOCKS) return mocks.me();
  const { data } = await http.get<User>("/me");
  return data;
}

export async function predict(files: { rgb: File; nir: File }): Promise<PredictResult> {
  if (USE_MOCKS) return mocks.predict(files);
  const form = new FormData();
  form.append("rgb", files.rgb);
  form.append("nir", files.nir);
  const { data } = await http.post<PredictResult>("/predict", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function listResults(): Promise<ResultSummary[]> {
  if (USE_MOCKS) return mocks.listResults();
  const { data } = await http.get<ResultSummary[]>("/results");
  return data;
}

export async function saveResult(resultId: string): Promise<{ ok: boolean }> {
  if (USE_MOCKS) return mocks.saveResult(resultId);
  const { data } = await http.post<{ ok: boolean }>("/results/save", { resultId });
  return data;
}

export async function getResult(id: string): Promise<ResultDetail> {
  if (USE_MOCKS) return mocks.getResult(id);
  const { data } = await http.get<ResultDetail>(`/results/${id}`);
  return data;
}
