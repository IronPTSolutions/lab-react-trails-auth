import { api, privateRequest } from "./api";

export async function login(values) {
  const response = await api.post("/login", values);
  return response.data;
}

export async function register(values) {
  const response = await api.post("/register", values);
  return response.data;
}

export async function logout(session) {
  return await privateRequest(
    {
      method: "POST",
      url: "/logout"
    },
    session
  );
}