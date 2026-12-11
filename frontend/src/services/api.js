
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: "XSRF-TOKEN",
    xsrfHeaderName: "X-XSRF-TOKEN"
});


// Fetch and attach CSRF token before every request that changes data
api.interceptors.request.use(async (config) => {
    const method = (config.method || "get").toLowerCase();

    if (["post", "put", "patch", "delete"].includes(method)) {
        const csrfResponse = await api.get("/api/auth/csrf");

        config.headers = config.headers || {};

        config.headers["X-XSRF-TOKEN"] = csrfResponse.data.token;
    }

    return config;
});


export default api;
