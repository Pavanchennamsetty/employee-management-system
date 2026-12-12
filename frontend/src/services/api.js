
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
    withCredentials: true
});

// Attach the CSRF token to requests that change data
api.interceptors.request.use(async (config) => {
    const method = (config.method || "get").toLowerCase();

    if (["post", "put", "patch", "delete"].includes(method)) {
        const response = await api.get("/api/auth/csrf");

        config.headers = config.headers || {};
        config.headers["X-XSRF-TOKEN"] = response.data.token;
    }

    return config;
});

export default api;
