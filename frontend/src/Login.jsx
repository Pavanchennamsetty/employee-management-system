
import React, { useState } from "react";
import "./Login.css";
import {
    sendPasswordResetOtp,
    resetAdminPassword
} from "./services/authService";

function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [resetMessage, setResetMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await onLogin({ username, password });
        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Invalid username or password."
                    : "Login failed. Please check the backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSendOtp = async () => {
    setError("");
    setResetMessage("");

    try {
        const response = await sendPasswordResetOtp();
        setOtpSent(true);
        setResetMessage(response.data.message);
    } catch (err) {
        setError(err.response?.data?.message || "Unable to send OTP.");
    }
};

const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setResetMessage("");

    try {
        const response = await resetAdminPassword(otp, newPassword);
        setResetMessage(response.data.message);
        setShowForgotPassword(false);
        setOtpSent(false);
        setOtp("");
        setNewPassword("");
    } catch (err) {
        setError(err.response?.data?.message || "Password reset failed.");
    }
};
    return (
        <div className="login-page">
            <div className="login-card">
                <h1>EMS Portal</h1>
                <p className="login-subtitle">Admin Login</p>

                <form onSubmit={handleSubmit}>
                    <label>Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter admin username"
                        required
                    />

                    <div className="password-field">
                        <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                        />

                       <button
                       type="button"
                       className="toggle-password"
                       onClick={() => setShowPassword(!showPassword)}
                       >
                       {showPassword ? "Hide" : "Show"}
                      </button>
                   </div>

                    {error && <p className="login-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>
                <p className="forgot-password-link">
                    <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                >
                    Forgot Password?
                   </button>
                </p>

                {showForgotPassword && (
    <div className="forgot-password-form">
        <h3>Reset Admin Password</h3>

        <button
            type="button"
            onClick={handleSendOtp}
            disabled={otpSent}
        >
            {otpSent ? "OTP Sent" : "Send OTP to Gmail"}
        </button>

        {otpSent && (
            <form onSubmit={handleResetPassword}>
                <label>Enter OTP</label>
                <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    required
                />

                <label>New Password</label>
                <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength="12"
                    required
                />

                <button type="submit">Reset Password</button>
            </form>
        )}

        <button
            type="button"
            onClick={() => {
                setShowForgotPassword(false);
                setError("");
                setResetMessage("");
            }}
        >
            Back to Login
        </button>
    </div>
)}

{resetMessage && (
    <p className="login-success">{resetMessage}</p>
)}
                <p className="login-footer">Employee Management System</p>
            </div>
        </div>
    );
}

export default Login;
