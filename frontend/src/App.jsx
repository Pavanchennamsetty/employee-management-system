
import { useState, useEffect } from "react";
import api from "./services/api";
import Login from "./Login";
import {
  loginAdmin,
  getCurrentUser,
  logoutAdmin
} from "./services/authService";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Users,
  UserCheck,
  CalendarCheck,
  Wallet,
  UserPlus,
  Building2,
  LayoutDashboard,
  ClipboardList,
  Settings,
  FileText
} from "lucide-react";

import {
  getAllEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  uploadEmployeePhoto,
  removeEmployeePhoto
} from "./services/employeeService";
import {
  getAllAttendance,
  markAttendance
} from "./services/attendanceService";
import {
  getAllDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment
} from "./services/departmentService";

import EmployeeIDCard from "./EmployeeIDCard";
import "./App.css";

function Dashboard({ username, onLogout }) {
  const downloadEmployeeReport = () => {
  const headers = [
    "ID",
    "Name",
    "Department",
    "Designation",
    "Email"
  ];

  const rows = employees.map((employee) => [
    employee.id,
    employee.name,
    employee.department,
    employee.designation,
    employee.email
  ]);

  const csvContent = [
    headers,
    ...rows
  ]
    .map((row) =>
      row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Employee_Report.csv";
  link.click();

  URL.revokeObjectURL(url);
};
const downloadEmployeePDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Employee Management System", 14, 20);

  doc.setFontSize(12);
  doc.text("Employee Report", 14, 30);

  autoTable(doc, {
    startY: 40,
    head: [[
      "ID",
      "Name",
      "Department",
      "Designation",
      "Email"
    ]],
    body: employees.map((employee) => [
      employee.id,
      employee.name,
      employee.department,
      employee.designation,
      employee.email
    ])
  });

  doc.save("Employee_Report.pdf");
};
const downloadAttendanceReport = () => {
  const headers = [
    "ID",
    "Employee ID",
    "Employee Name",
    "Attendance Date",
    "Check In",
    "Check Out",
    "Status"
  ];

  const rows = filteredAttendance.map((record) => [
    record.id,
    record.employeeId,
      employees.find(
    (employee) => employee.id === record.employeeId
  )?.name || "Unknown",
    record.attendanceDate,
    record.checkIn,
    record.checkOut,
    record.status
  ]);

  const csvContent = [
    headers,
    ...rows
  ]
    .map((row) =>
      row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Attendance_Report.csv";
  link.click();

  URL.revokeObjectURL(url);
};
const downloadAttendancePDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Employee Management System", 14, 20);

  doc.setFontSize(12);
  doc.text("Attendance Report", 14, 30);

  autoTable(doc, {
    startY: 40,
    head: [[
      "ID",
      "Employee ID",
      "Employee Name",
      "Date",
      "Check In",
      "Check Out",
      "Status"
    ]],
    body: filteredAttendance.map((record) => [
      record.id,
      record.employeeId,
      employees.find(
        (employee) => employee.id === record.employeeId
      )?.name || "Unknown",
      record.attendanceDate,
      record.checkIn,
      record.checkOut,
      record.status
    ])
  });

  doc.save("Attendance_Report.pdf");
};
const downloadDepartmentPDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Employee Management System", 14, 20);

  doc.setFontSize(12);
  doc.text("Department-wise Employee Report", 14, 30);

  autoTable(doc, {
    startY: 40,
    head: [[
      "Department ID",
      "Department Name",
      "Total Employees"
    ]],
    body: departments.map((department) => [
      department.id,
      department.name,
      employees.filter(
        (employee) => employee.department === department.name
      ).length
    ])
  });

  doc.save("Department_Report.pdf");
};
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [departments, setDepartments] = useState([]);

  const [departmentForm, setDepartmentForm] = useState({
  name: "",
  description: ""
});

  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [departmentLoading, setDepartmentLoading] = useState(true); 
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOption, setSortOption] = useState("NAME_ASC");
  const [attendance, setAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    salary: "",
    joiningDate: "",
    status: "ACTIVE"
  });

  const [attendanceForm, setAttendanceForm] = useState({
  employeeId: "",
  attendanceDate: "",
  checkIn: "",
  checkOut: "",
  status: "PRESENT"
});

  // Fetch employees from backend
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await getAllEmployees();
        setEmployees(response.data);
      } catch (err) {
        console.error(err);
        setError("Unable to load employees.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // Fetch departments from backend
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getAllDepartments();
        setDepartments(response.data);
      } catch (err) {
        console.error("Department Error:", err);
      } finally {
        setDepartmentLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  // Fetch attendance records from backend
useEffect(() => {
  const fetchAttendance = async () => {
    try {
      const response = await getAllAttendance();
      setAttendance(response.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load attendance records.");
    } finally {
      setAttendanceLoading(false);
    }
  };

  fetchAttendance();
}, []);
const today = new Date();

const todayDate = `${today.getFullYear()}-${String(
  today.getMonth() + 1
).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const presentToday = attendance.filter(
  (record) =>
    record.attendanceDate === todayDate &&
    record.status === "PRESENT"
).length;

const onLeave = attendance.filter(
  (record) =>
    record.attendanceDate === todayDate &&
    record.status === "LEAVE"
).length;

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };
  const handleAttendanceChange = (e) => {
  const { name, value } = e.target;

  setAttendanceForm({
    ...attendanceForm,
    [name]: value
  });
};

const handleDepartmentChange = (e) => {
  const { name, value } = e.target;

  setDepartmentForm({
    ...departmentForm,
    [name]: value
  });
};

const handleDepartmentSubmit = async (e) => {
  e.preventDefault();

  try {
    if (editingDepartmentId) {
      await updateDepartment(editingDepartmentId, departmentForm);
    } else {
      await addDepartment(departmentForm);
    }

    const response = await getAllDepartments();
    setDepartments(response.data);

    setDepartmentForm({
      name: "",
      description: ""
    });

    setEditingDepartmentId(null);

    alert(
      editingDepartmentId
        ? "Department updated successfully!"
        : "Department added successfully!"
    );

  } catch (err) {
    console.error("Department Error:", err);
    alert("Unable to save department.");
  }
};

const handleDepartmentEdit = (department) => {
  setEditingDepartmentId(department.id);

  setDepartmentForm({
    name: department.name,
    description: department.description || ""
  });
};

const handleDepartmentDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this department?"
  );

  if (!confirmDelete) return;

  try {
    await deleteDepartment(id);

    const response = await getAllDepartments();
    setDepartments(response.data);

    alert("Department deleted successfully!");

  } catch (err) {
    console.error("Department Error:", err);
    alert("Unable to delete department.");
  }
};

  const handleEdit = (employee) => {
  setEditingId(employee.id);

  setFormData({
    name: employee.name,
    email: employee.email,
    phone: employee.phone || "",
    department: employee.department,
    designation: employee.designation,
    salary: employee.salary,
    joiningDate: employee.joiningDate,
    status: employee.status || "ACTIVE",
    photo: employee.photo || null
  });

  setMessage("");
  setError("");

  document.querySelector(".form-section")?.scrollIntoView({
  behavior: "smooth",
  block: "start"
});
};

const handleEmployeePhotoUpload = async (event) => {
  const file = event.target.files[0];

  if (!file || !selectedEmployee) return;

  if (!file.type.startsWith("image/")) {
    setError("Please select a valid image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Photo size must be less than 5 MB.");
    return;
  }

  try {
    setError("");
    setMessage("");

    const response = await uploadEmployeePhoto(
      selectedEmployee.id,
      file
    );

    setSelectedEmployee(response.data);

    const employeesResponse = await getAllEmployees();
    setEmployees(employeesResponse.data);

    setMessage("Employee photo uploaded successfully!");
  } catch (error) {
    console.error(error);
    setError("Unable to upload employee photo.");
  }

  event.target.value = "";
};
const handleRemoveEmployeePhoto = async () => {
  if (!selectedEmployee?.photo) return;

  const confirmRemove = window.confirm(
    "Are you sure you want to remove this employee photo?"
  );

  if (!confirmRemove) return;

  try {
    setError("");
    setMessage("");

    const response = await removeEmployeePhoto(selectedEmployee.id);

    setSelectedEmployee(response.data);

    const employeesResponse = await getAllEmployees();
    setEmployees(employeesResponse.data);

    setMessage("Employee photo removed successfully!");
  } catch (error) {
    console.error(error);
    setError("Unable to remove employee photo.");
  }
};

const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this employee?"
  );

  if (!confirmDelete) {
    return;
  }

  try {
    await deleteEmployee(id);

    setEmployees((previousEmployees) =>
      previousEmployees.filter((employee) => employee.id !== id)
    );

    setMessage("Employee deleted successfully!");
    setError("");

  } catch (err) {
    console.error(err);
    setError("Unable to delete employee. Please try again.");
  }
};

const downloadEmployeeProfilePDF = () => {
  if (!selectedEmployee) return;

  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text("Employee Profile", 14, 20);

  doc.setFontSize(11);

  doc.text(`Employee ID: ${selectedEmployee.id}`, 14, 35);
  doc.text(`Name: ${selectedEmployee.name}`, 14, 43);
  doc.text(`Email: ${selectedEmployee.email}`, 14, 51);
  doc.text(`Department: ${selectedEmployee.department}`, 14, 59);
  doc.text(`Designation: ${selectedEmployee.designation}`, 14, 67);
  doc.text(`Salary: ${selectedEmployee.salary}`, 14, 75);
  doc.text(`Joining Date: ${selectedEmployee.joiningDate}`, 14, 83);
  doc.text(
    `Experience: ${calculateExperience(selectedEmployee.joiningDate)}`,
    14,
    91
  );
  doc.text(
    `Employment Status: ${selectedEmployee.status || "ACTIVE"}`,
    14,
    99
  );

  const employeeAttendance = attendance.filter(
    (record) => record.employeeId === selectedEmployee.id
  );

  doc.setFontSize(15);
  doc.text("Attendance Summary", 14, 115);

  doc.setFontSize(11);
  doc.text(
    `Total Records: ${employeeAttendance.length}`,
    14,
    125
  );

  doc.text(
    `Present Days: ${employeeAttendance.filter(r => r.status === "PRESENT").length}`,
    14,
    133
  );

  doc.text(
    `Absent Days: ${employeeAttendance.filter(r => r.status === "ABSENT").length}`,
    14,
    141
  );

  doc.text(
    `Leave Days: ${employeeAttendance.filter(r => r.status === "LEAVE").length}`,
    14,
    149
  );

  doc.text("Attendance History", 14, 165);

  autoTable(doc, {
    startY: 172,
    head: [["Date", "Check In", "Check Out", "Status"]],
    body: employeeAttendance.map(record => [
      record.attendanceDate,
      record.checkIn || "-",
      record.checkOut || "-",
      record.status
    ]),
    theme: "grid",
    styles: {
      fontSize: 9
    },
    headStyles: {
      fillColor: [37, 99, 235]
    }
  });

  const fileName = selectedEmployee.name.replace(
    /[^a-z0-9]/gi,
    "_"
  );

  doc.save(`${fileName}_Employee_Profile.pdf`);
};


  // Submit employee form
  const handleSubmit = async (event) => {
  event.preventDefault();
  // Validate employee salary
if (!formData.salary || Number(formData.salary) < 1) {
  setError("Salary must be at least 1.");
  setMessage("");
  return;
}

// Check for duplicate email addresses
const enteredEmail = formData.email.trim().toLowerCase();

const emailExists = employees.some(
  (emp) =>
    emp.email?.trim().toLowerCase() === enteredEmail &&
    String(emp.id) !== String(editingId)
);

if (emailExists) {
  setError("This email address is already used by another employee.");
  setMessage("");
  return;
}

setSaving(true);
  setError("");
  setMessage("");

  try {
      const employee = {
      ...formData,
      salary: Number(formData.salary),
      photo: formData.photo || null
  };

  console.log("Employee data being sent:", employee);

    let response;

    if (editingId) {
      response = await updateEmployee(editingId, employee);

      setEmployees((previousEmployees) =>
        previousEmployees.map((emp) =>
          emp.id === editingId ? response.data : emp
        )
      );

      setMessage("Employee updated successfully!");
      setEditingId(null);

    } else {
      response = await addEmployee(employee);

      setEmployees((previousEmployees) => [
        ...previousEmployees,
        response.data
      ]);

      setMessage("Employee added successfully!");
    }

    setFormData({
      name: "",
      email: "",
      phone: "",
      department: "",
      designation: "",
      salary: "",
      joiningDate: "",
      status: "ACTIVE"
    });

  } catch (err) {
    console.error(err);
    setError("Unable to save employee. Please try again.");
  } finally {
    setSaving(false);
  }
};
const handleAttendanceSubmit = async (e) => {
  e.preventDefault();

  try {
    // Send attendance data to backend
    await markAttendance({
      ...attendanceForm,
      employeeId: Number(attendanceForm.employeeId)
    });

    // Refresh attendance records
    const response = await getAllAttendance();
    setAttendance(response.data);

    // Clear the form
    setAttendanceForm({
      employeeId: "",
      attendanceDate: "",
      checkIn: "",
      checkOut: "",
      status: "PRESENT"
    });

    alert("Attendance marked successfully!");

  } catch (error) {
    console.error("Attendance Error:", error);
    alert("Failed to mark attendance!");
  }
};


const filteredEmployees = employees.filter((employee) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    employee.name.toLowerCase().includes(search) ||
    employee.email.toLowerCase().includes(search) ||
    String(employee.id).includes(search) ||
    (employee.designation || "").toLowerCase().includes(search);

  const matchesDepartment =
    departmentFilter === "ALL" ||
    employee.department === departmentFilter;

  const matchesStatus =
    statusFilter === "ALL" ||
    (employee.status || "ACTIVE") === statusFilter;

  return matchesSearch && matchesDepartment && matchesStatus;
});

const sortedEmployees = [...filteredEmployees].sort((a, b) => {
  switch (sortOption) {
    case "NAME_ASC":
      return a.name.localeCompare(b.name);

    case "NAME_DESC":
      return b.name.localeCompare(a.name);

    case "SALARY_ASC":
      return Number(a.salary || 0) - Number(b.salary || 0);

    case "SALARY_DESC":
      return Number(b.salary || 0) - Number(a.salary || 0);

    case "DATE_DESC":
      return (b.joiningDate || "").localeCompare(a.joiningDate || "");

    default:
      return 0;
  }
});

const activeEmployees = employees.filter(
  (employee) => (employee.status || "ACTIVE") === "ACTIVE"
).length;

const inactiveEmployees = employees.filter(
  (employee) => employee.status === "INACTIVE"
).length;

const employeesOnLeave = employees.filter(
  (employee) => employee.status === "ON LEAVE"
).length;


const calculateExperience = (joiningDate) => {
  if (!joiningDate) return "Not available";

  const startDate = new Date(joiningDate + "T00:00:00");
  const today = new Date();

  let years = today.getFullYear() - startDate.getFullYear();
  let months = today.getMonth() - startDate.getMonth();

  if (today.getDate() < startDate.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) return "Not available";

  return `${years} years, ${months} months`;
};




const departmentChartData = departments.map((department) => ({
  name: department.name,
  employees: employees.filter(
    (employee) => employee.department === department.name
  ).length
}));
const attendanceChartData = [
  {
    name: "Present",
    value: attendance.filter(
      (record) => record.status === "PRESENT"
    ).length
  },
  {
    name: "Absent",
    value: attendance.filter(
      (record) => record.status === "ABSENT"
    ).length
  },
  {
    name: "Leave",
    value: attendance.filter(
      (record) => record.status === "LEAVE"
    ).length
  },
  {
    name: "WFH",
    value: attendance.filter(
      (record) => record.status === "WFH"
    ).length
  }
];

const monthlyAttendanceData = Object.entries(
  attendance.reduce((monthlyData, record) => {
    const monthKey = record.attendanceDate.substring(0, 7);

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = 0;
    }

    monthlyData[monthKey] += 1;

    return monthlyData;
  }, {})
)
  .sort(([monthA], [monthB]) => monthA.localeCompare(monthB))
  .map(([month, total]) => {
    const [year, monthNumber] = month.split("-");

    return {
      month: new Date(
        Number(year),
        Number(monthNumber) - 1
      ).toLocaleString("en-US", {
        month: "short",
        year: "numeric"
      }),
      attendance: total
    };
  });

const filteredAttendance = attendance.filter((record) => {
  const matchesFromDate =
    !fromDate || record.attendanceDate >= fromDate;

  const matchesToDate =
    !toDate || record.attendanceDate <= toDate;

  return matchesFromDate && matchesToDate;
});
console.log("Attendance records:", attendance);
console.log("Filtered attendance records:", filteredAttendance);
console.log("CSV rows:", filteredAttendance.map(record => [
  record.id,
  record.employeeId,
  record.attendanceDate,
  record.checkIn,
  record.checkOut,
  record.status
]));

  return (
    <div className="app">

      <aside className="sidebar">
    <h2>EMS Portal</h2>

    <div className="admin-info">
        <p>Welcome, {username}</p>

        <button
            type="button"
            className="logout-btn"
            onClick={onLogout}
        >
            Logout
        </button>
    </div>

        <nav>
          <a className="active" href="#">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>
          <a href="#employees">
            <Users size={19} />
            <span>Employees</span>
          </a>
          <a href="#attendance">
            <CalendarCheck size={19} />
            <span>Attendance</span>
          </a>
          <a href="#departments">
            <Building2 size={19} />
            <span>Departments</span>
          </a>
          <a href="#reports">
            <FileText size={19} />
            <span>Reports</span>
          </a>
          <a href="#">
            <Settings size={19} />
            <span>Settings</span>
          </a> 
        </nav>
      </aside>

      <main className="main-content">

{selectedEmployee && (
  <div className="modal-overlay">
    <div className="employee-profile-modal">
      
      <div className="profile-header">
        <div className="employee-photo-section">
  <label className="employee-avatar photo-upload-label">
    {selectedEmployee.photo ? (
      <img
        src={`http://localhost:8080/uploads/employees/${selectedEmployee.photo}`}
        alt={selectedEmployee.name}
      />
    ) : (
      selectedEmployee.name
        ?.split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    )}

    <input
      type="file"
      accept="image/png,image/jpeg,image/webp"
      onChange={handleEmployeePhotoUpload}
      hidden
    />

    <span className="photo-upload-hint">Change Photo</span>
  </label>

  {selectedEmployee.photo && (
    <button
      type="button"
      className="remove-photo-btn"
      onClick={handleRemoveEmployeePhoto}
    >
      Remove Photo
    </button>
  )}
</div>

<div className="profile-header-info">
          <h2>{selectedEmployee.name}</h2>
          <p>{selectedEmployee.designation}</p>

          <span>{selectedEmployee.department}</span>

          <span className={`status-badge ${(selectedEmployee.status || "ACTIVE").toLowerCase().replace(" ", "-")}`}>
            {selectedEmployee.status || "ACTIVE"}
          </span>
        </div>
      </div>
      <EmployeeIDCard employee={selectedEmployee} />


            <div className="profile-actions">
            <button onClick={() => window.print()}>
             Print Profile
            </button>
            <button onClick={downloadEmployeeProfilePDF}>
            Download PDF
            </button>

            <button
            onClick={() => setSelectedEmployee(null)}
             >
            Close
            </button>
          </div>

      <div className="profile-details">
        <p><strong>Employee ID:</strong> {selectedEmployee.id}</p>
        <p><strong>Name:</strong> {selectedEmployee.name}</p>
        <p><strong>Email:</strong> {selectedEmployee.email}</p>
        <p><strong>Phone:</strong> {selectedEmployee.phone || "Not provided"}</p>
        <p><strong>Department:</strong> {selectedEmployee.department}</p>
        <p><strong>Designation:</strong> {selectedEmployee.designation}</p>
        <p><strong>Salary:</strong> {selectedEmployee.salary}</p>
        <p><strong>Joining Date:</strong> {selectedEmployee.joiningDate}</p>

        <p>
          <strong>Experience:</strong>{" "}
          {calculateExperience(selectedEmployee.joiningDate)}
        </p>


        
        <p>
          <strong>Employment Status:</strong>{" "}
          <span className={`status-badge ${(selectedEmployee.status || "ACTIVE").toLowerCase().replace(" ", "-")}`}>
            {selectedEmployee.status || "ACTIVE"}
          </span>
        </p>


      </div>
    
      <div className="attendance-summary">
        

        <p>
          <strong>Total Records:</strong>{" "}
          {attendance.filter(
            (record) => record.employeeId === selectedEmployee.id
          ).length}
        </p>

        <p>
          <strong>Present Days:</strong>{" "}
          {attendance.filter(
            (record) =>
              record.employeeId === selectedEmployee.id &&
              record.status === "PRESENT"
          ).length}
        </p>

        <p>
          <strong>Absent Days:</strong>{" "}
          {attendance.filter(
            (record) =>
              record.employeeId === selectedEmployee.id &&
              record.status === "ABSENT"
          ).length}
        </p>

        <p>
          <strong>Leave Days:</strong>{" "}
          {attendance.filter(
            (record) =>
              record.employeeId === selectedEmployee.id &&
              record.status === "LEAVE"
          ).length}
        </p>
      </div>

<div className="attendance-history">
  <h3>Attendance History</h3>

  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Check In</th>
          <th>Check Out</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {attendance
          .filter(
            (record) => record.employeeId === selectedEmployee.id
          )
          .sort((a, b) =>
            b.attendanceDate.localeCompare(a.attendanceDate)
          )
          .map((record) => (
            <tr key={record.id}>
              <td>{record.attendanceDate}</td>
              <td>{record.checkIn}</td>
              <td>{record.checkOut}</td>
              <td>{record.status}</td>
            </tr>
          ))}

        {attendance.filter(
          (record) => record.employeeId === selectedEmployee.id
        ).length === 0 && (
          <tr>
            <td colSpan="4">No attendance history found.</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>

      </div>
  </div>
)}

        <header className="header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to Employee Management System</p>
          </div>

          <div className="profile">
            <span>Admin</span>
            <div className="avatar">A</div>
          </div>
        </header>

        {/* Dashboard Cards */}
        <section className="cards">

          <div className="card">
            <Users size={30} />
            <h3>Total Employees</h3>
            <h2>{employees.length}</h2>
          </div>

          <div className="card">
            <UserCheck size={30} />
            <h3>Present Today</h3>
            <h2>{presentToday}</h2>
          </div>

          <div className="card">
            <CalendarCheck size={30} />
            <h3>On Leave</h3>
            <h2>{onLeave}</h2>
          </div>

          <div className="card">
            <Wallet size={30} />
            <h3>Departments</h3>
            <h2>{departments.length}</h2>
          </div>

          <div className="card">
            <UserCheck size={30} />
            <h3>Active Employees</h3>
            <h2>{activeEmployees}</h2>
          </div>

          <div className="card">
            <Users size={30} />
            <h3>Inactive Employees</h3>
            <h2>{inactiveEmployees}</h2>
          </div>

          <div className="card">
            <CalendarCheck size={30} />
            <h3>Employees on Leave</h3>
            <h2>{employeesOnLeave}</h2>
          </div>


        </section>
        <div className="chart-section">
           <h2>Department-wise Employee Distribution</h2>
           <div className="chart-container">
            {departmentChartData.length > 0 ? (
               <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="employees" fill="#2563eb" name="Employees" />
                </BarChart>
               </ResponsiveContainer>
             ) : (
               <p>No department data available.</p>
               )}
             </div>
            
        </div>
        
        <div className="chart-section">
  <h2>Attendance Status Overview</h2>

  <div className="chart-container">
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={attendanceChartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {attendanceChartData.map((entry, index) => (
            <Cell key={`cell-${index}`} />
          ))}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
</div>
 
<div className="chart-section">
  <h2>Monthly Attendance Overview</h2>

  <div className="chart-container">
    {monthlyAttendanceData.length > 0 ? (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyAttendanceData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="attendance"
            fill="#16a34a"
            name="Attendance Records"
          />
        </BarChart>
      </ResponsiveContainer>
    ) : (
      <p>No monthly attendance data available.</p>
    )}
  </div>
</div>

<div className="chart-section">
  <h2>Recent Attendance Activity</h2>

  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Employee Name</th>
          <th>Date</th>
          <th>Check In</th>
          <th>Check Out</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {[...attendance]
          .sort((a, b) =>
            b.attendanceDate.localeCompare(a.attendanceDate)
          )
          .slice(0, 5)
          .map((record) => {
            const employee = employees.find(
              (emp) => emp.id === record.employeeId
            );

            return (
              <tr key={record.id}>
                <td>{employee ? employee.name : "Unknown"}</td>
                <td>{record.attendanceDate}</td>
                <td>{record.checkIn}</td>
                <td>{record.checkOut}</td>
                
                <td>
                  <span className={`attendance-status ${record.status?.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>

              </tr>
            );
          })}

        {attendance.length === 0 && (
          <tr>
            <td colSpan="5">No attendance records found.</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>



        {/* Add Employee Form */}
        <section className="form-section">
          <h2>
            <UserPlus size={22} />
            {editingId ? "Edit Employee" : "Add New Employee"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <input
                type="text"
                name="name"
                placeholder="Employee Name"
                value={formData.name}
                onChange={handleChange}
                pattern="[A-Za-z ]+"
                title="Name should contain only letters and spaces."
                minLength="3"
                maxLength="50"
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone || ""}
                onChange={handleChange}
                pattern="[0-9]{10}"
                title="Enter a valid 10-digit phone number."
                maxLength="10"
                required
              />

              <select
                 name="department"
                 value={formData.department}
                 onChange={handleChange}
                 required
              >
                 <option value="">Select Department</option>
                 {departments.map((department) => (
                  <option key={department.id} value={department.name}>
                    {department.name}
                  </option>
                ))}
              </select>
                

              <input
                type="text"
                name="designation"
                placeholder="Designation"
                value={formData.designation}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="salary"
                placeholder="Salary"
                min="1"
                step="0.01"
                value={formData.salary}
                onChange={handleChange}
                required
              />

              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                required
              />

<select
  name="status"
  value={formData.status || "ACTIVE"}
  onChange={handleChange}
  required
>
  <option value="ACTIVE">Active</option>
  <option value="INACTIVE">Inactive</option>
  <option value="ON LEAVE">On Leave</option>
</select>


            </div>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Employee"
                  : "Add Employee"}
              </button>

          </form>

          {message && (
            <p className="success-message">{message}</p>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

        </section>

        {/* Employee Table */}
        <section className="employee-section" id="employees">

          <h2>Employee List</h2>
          <input 
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="ALL">All Departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.name}>
                {department.name}
              </option>
            ))}

          </select>

<select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
  <option value="ALL">All Statuses</option>
  <option value="ACTIVE">Active</option>
  <option value="INACTIVE">Inactive</option>
  <option value="ON LEAVE">On Leave</option>
</select>


<select
  value={sortOption}
  onChange={(e) => setSortOption(e.target.value)}
>
  <option value="NAME_ASC">Name (A-Z)</option>
  <option value="NAME_DESC">Name (Z-A)</option>
  <option value="SALARY_ASC">Salary (Low to High)</option>
  <option value="SALARY_DESC">Salary (High to Low)</option>
  <option value="DATE_DESC">Joining Date (Newest First)</option>
</select>


          {loading && <p>Loading employees...</p>}

          {!loading && (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              
<tbody>
  {filteredEmployees.length > 0 ? (
    sortedEmployees.map((employee) => (
      <tr key={employee.id}>
        <td>{employee.id}</td>
        <td>{employee.name}</td>
        <td>{employee.department}</td>
        <td>{employee.designation}</td>
        <td>{employee.email}</td>

        <td>{employee.phone || "Not provided"}</td>

        <td>
          <span className={`status-badge ${(employee.status || "ACTIVE").toLowerCase().replace(" ", "-")}`}>
            {employee.status || "ACTIVE"}
          </span>
        </td>

        <td>
          <button onClick={() => setSelectedEmployee(employee)}>
            View
          </button>

          <button onClick={() => handleEdit(employee)}>
            Edit
          </button>

          <button onClick={() => handleDelete(employee.id)}>
            Delete
          </button>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="7">No employees found.</td>
    </tr>
  )}
</tbody>

            </table>
          )}

        </section>

{/* Attendance Table */}
<section className="employee-section" id="attendance">
{/* Mark Attendance Form */}
<div className="employee-form">
  <h2>Mark Attendance</h2>

  <form onSubmit={handleAttendanceSubmit}>

    <select
      name="employeeId"
      value={attendanceForm.employeeId}
      onChange={handleAttendanceChange}
      required
    >
      <option value="">Select Employee</option>

      {employees.map((employee) => (
        <option key={employee.id} value={employee.id}>
          {employee.name} (ID: {employee.id})
        </option>
      ))}
    </select>

    <input
      type="date"
      name="attendanceDate"
      value={attendanceForm.attendanceDate}
      onChange={handleAttendanceChange}
      required
    />

    <input
      type="time"
      name="checkIn"
      value={attendanceForm.checkIn}
      onChange={handleAttendanceChange}
      required
    />

    <input
      type="time"
      name="checkOut"
      value={attendanceForm.checkOut}
      onChange={handleAttendanceChange}
      required
    />

    <select
      name="status"
      value={attendanceForm.status}
      onChange={handleAttendanceChange}
      required
    >
      <option value="PRESENT">PRESENT</option>
      <option value="ABSENT">ABSENT</option>
      <option value="LEAVE">LEAVE</option>
      <option value="WFH">WFH</option>
    </select>

    <button type="submit">
      Mark Attendance
    </button>

  </form>
</div>
{/* Attendance Records */}
<div className="attendance-records"></div>
  <h2>Attendance Records</h2>

  {attendanceLoading && <p>Loading attendance...</p>}

  {!attendanceLoading && (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Employee Name</th>
          <th>Date</th>
          <th>Check In</th>
          <th>Check Out</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {attendance.length > 0 ? (
          attendance.map((record) => (
            <tr key={record.id}>
              <td>{record.id}</td>
              <td>
                 {employees.find(
                  (employee) => employee.id === record.employeeId
                 )?.name || "Unknown Employee"}
              </td>
              <td>{record.attendanceDate}</td>
              <td>{record.checkIn}</td>
              <td>{record.checkOut}</td>
              <td>{record.status}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6">No attendance records found.</td>
          </tr>
        )}
      </tbody>
    </table>
  )}

</section>

{/* Departments Section */}
<section className="employee-section" id="departments">

  <h2>Department Management</h2>

  {/* Add Department Form */}
  <div className="employee-form">
    <h3>
      {editingDepartmentId ? "Edit Department" : "Add New Department"}
    </h3>

    <form onSubmit={handleDepartmentSubmit}>

      <input
        type="text"
        name="name"
        placeholder="Department Name"
        value={departmentForm.name}
        onChange={handleDepartmentChange}
        required
      />

      <textarea
        name="description"
        placeholder="Department Description"
        value={departmentForm.description}
        onChange={handleDepartmentChange}
        rows="3"
      />

      <button type="submit">
        {editingDepartmentId ? "Update Department" : "Add Department"}
      </button>

      {editingDepartmentId && (
        <button
          type="button"
          onClick={() => {
            setEditingDepartmentId(null);
            setDepartmentForm({
              name: "",
              description: ""
            });
          }}
        >
          Cancel
        </button>
      )}

    </form>
  </div>

  {/* Department Table */}
  <h3>Department List</h3>

  {departmentLoading && <p>Loading departments...</p>}

  {!departmentLoading && (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Department Name</th>
          <th>Description</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        {departments.length > 0 ? (
          departments.map((department) => (
            <tr key={department.id}>
              <td>{department.id}</td>
              <td>{department.name}</td>
              <td>{department.description}</td>
              <td>
                <button onClick={() => handleDepartmentEdit(department)}>
                  Edit
                </button>

                <button onClick={() => handleDepartmentDelete(department.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="4">
              No departments found. Please add a department.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )}

</section>
{/* REPORTS SECTION */}
<section className="employee-section" id="reports">
  <h2>Reports</h2>

  <div className="cards">
    <div className="card">
      <h3>Total Employees</h3>
      <h2>{employees.length}</h2>
    </div>

    <div className="card">
      <h3>Total Departments</h3>
      <h2>{departments.length}</h2>
    </div>

    <div className="card">
      <h3>Present Today</h3>
      <h2>{presentToday}</h2>
    </div>

    <div className="card">
      <h3>On Leave</h3>
      <h2>{onLeave}</h2>
    </div>
  </div>

  <div className="report-header">
  <h3>Employee Report</h3>

  <button onClick={downloadEmployeeReport}>
    Download Employee Report
  </button>

  <button onClick={downloadEmployeePDF}>
    Download Employee PDF
  </button>
</div>
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Department</th>
        <th>Designation</th>
        <th>Email</th>
        <th>Phone</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>

    <tbody>
      {employees.length > 0 ? (
        employees.map((employee) => (
          <tr key={employee.id}>
            <td>{employee.id}</td>
            <td>{employee.name}</td>
            <td>{employee.department}</td>
            <td>{employee.designation}</td>
            <td>{employee.email}</td>
            <td>{employee.phone || "Not provided"}</td>
            <td>{employee.status || "ACTIVE"}</td>
            <td>
              <button onClick={() => setSelectedEmployee(employee)}>
                View
              </button>
              <button onClick={() => handleEdit(employee)}>
                Edit
              </button>
              <button onClick={() => handleDelete(employee.id)}>
                Delete
              </button>
              </td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="5">No employees found.</td>
        </tr>
      )}
    </tbody>
  </table>
  <br />

<div className="report-header">
  <h3>Attendance Report</h3>
  <button onClick={downloadAttendanceReport}>
    Download Attendance Report
  </button>
  <button onClick={downloadAttendancePDF}>
    Download Attendance PDF
  </button>
</div>
<div className="form-grid">
  <div>
    <label>From Date</label>
    <input
      type="date"
      value={fromDate}
      onChange={(e) => setFromDate(e.target.value)}
    />
  </div>

  <div>
    <label>To Date</label>
    <input
      type="date"
      value={toDate}
      onChange={(e) => setToDate(e.target.value)}
    />
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Employee ID</th>
      <th>Employee Name</th>
      <th>Date</th>
      <th>Check In</th>
      <th>Check Out</th>
      <th>Status</th>
    </tr>
  </thead>

  <tbody>
    {attendance.length > 0 ? (
      filteredAttendance.map((record) => (
        <tr key={record.id}>
          <td>{record.id}</td>
          <td>{record.employeeId}</td>
          <td>
            {employees.find(
              (employee) => employee.id === record.employeeId
            )?.name || "Unknown"}
          </td>
          <td>{record.attendanceDate}</td>
          <td>{record.checkIn}</td>
          <td>{record.checkOut}</td>
          <td>{record.status}</td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan="6">No attendance records found.</td>
      </tr>
    )}
  </tbody>
</table>
<br />

<div className="report-header">
  <h3>Department-wise Employee Report</h3>
  <button onClick={downloadDepartmentPDF}>
    Download Department PDF
  </button>
</div>

<table>
  <thead>
    <tr>
      <th>Department</th>
      <th>Total Employees</th>
    </tr>
  </thead>

  <tbody>
    {departments.length > 0 ? (
      departments.map((department) => (
        <tr key={department.id}>
          <td>{department.name}</td>
          <td>
            {
              employees.filter(
                (employee) => employee.department === department.name
              ).length
            }
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan="2">No departments found.</td>
      </tr>
    )}
  </tbody>
</table>
</section>


      </main>
    </div>
  );

}

// Main App - Admin Authentication
function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Automatically handle expired admin sessions
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        if (
          (status === 401 || status === 403) &&
          !requestUrl.includes("/api/auth/login")
        ) {
          setUser(null);
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);


  // Check whether admin is already logged in
  useEffect(() => {
    getCurrentUser()
      .then((response) => {
        setUser(response.data);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setCheckingSession(false);
      });
  }, []);

  // Handle admin login
  const handleLogin = async (credentials) => {
    await loginAdmin(credentials);

    const response = await getCurrentUser();
    setUser(response.data);
  };

  // Handle admin logout
  const handleLogout = async () => {
    await logoutAdmin();
    setUser(null);
  };

  if (checkingSession) {
    return <div>Checking login...</div>;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      username={user.username}
      onLogout={handleLogout}
    />
  );
}

export default App;

