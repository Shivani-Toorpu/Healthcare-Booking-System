import axios from "axios";
const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });
API.interceptors.request.use((req) => {
  const token = JSON.parse(localStorage.getItem("user") || "null")?.token;
  if (token) req.headers.Authorization = "Bearer " + token;
  return req;
});
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config.url.startsWith("/auth/")
    ) {
      localStorage.removeItem("user");
      location.replace("/login");
    }
    return Promise.reject(error);
  },
);
export function message(error: unknown): string {
  return (
    (axios.isAxiosError(error) && error.response?.data?.message) ||
    "Unable to connect. Please try again."
  );
}
export default API;
