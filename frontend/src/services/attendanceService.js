
import api from "./api";

const API_URL = "/api/attendance";

// Get all attendance records
export const getAllAttendance = () => {
    return api.get(API_URL);
};

// Mark attendance
export const markAttendance = (attendance) => {
    return api.post(API_URL, attendance);
};
