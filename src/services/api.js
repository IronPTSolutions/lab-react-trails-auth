import axios from "axios";
export const api = axios.create({ baseURL: "/api" });

export async function privateRequest(config, { token, onUnauthorized }) {
  config.headers = {
    ...config.headers,
    Authorization: `Bearer ${token.accessToken}`
  }

  try {
    const response = await api.request(config);
    return response.data;
  } catch (error) {
    if(error.response?.status === 401) {
      onUnauthorized()
    }

    throw error;
  }
}
