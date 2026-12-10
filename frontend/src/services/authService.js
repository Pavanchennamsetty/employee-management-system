
import api from "./api";

// Admin login
export const loginAdmin = (credentials) => {
    return api.post("/api/auth/login", credentials);
};

// Get logged-in admin
export const getCurrentUser = () => {
    return api.get("/api/auth/me");
};

// Admin logout
export const logoutAdmin = () => {
    return api.post("/api/auth/logout", {});
};

// Send password reset OTP
export const sendPasswordResetOtp = () => {
    return api.post("/api/auth/forgot-password", {});
};

// Reset admin password
export const resetAdminPassword = (otp, newPassword) => {
    return api.post("/api/auth/reset-password", {
        otp,
        newPassword
    });
};
