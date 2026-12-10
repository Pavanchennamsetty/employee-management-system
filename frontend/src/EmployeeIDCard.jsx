
import React from "react";
import { jsPDF } from "jspdf";
import "./EmployeeIDCard.css";

function EmployeeIDCard({ employee }) {
  if (!employee) return null;

   
const downloadIDCard = async () => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [100, 60]
  });

  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, 100, 15, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.text("COMPANY NAME", 5, 7);

  doc.setFontSize(6);
  doc.text("EMPLOYEE IDENTITY CARD", 5, 12);

  // Employee photo or initials
  let photoAdded = false;

  if (employee.photo) {
    try {
      const imageUrl =
        `http://localhost:8080/uploads/employees/${employee.photo}`;

      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error("Photo could not be loaded");
      }

      const blob = await response.blob();

      const photoData = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(blob);
      });

      const imageFormat = photoData.startsWith("data:image/png")
        ? "PNG"
        : "JPEG";

      doc.addImage(photoData, imageFormat, 5, 21, 22, 25);

      photoAdded = true;
    } catch (error) {
      console.error("Unable to add employee photo:", error);
    }
  }

  if (!photoAdded) {
    doc.setFillColor(219, 234, 254);
    doc.roundedRect(5, 21, 22, 25, 2, 2, "F");

    doc.setTextColor(30, 64, 175);
    doc.setFontSize(20);

    const initials = employee.name
      ?.split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase() || "E";

    doc.text(initials, 16, 37, { align: "center" });
  }

  doc.setTextColor(30, 58, 138);
  doc.setFontSize(10);
  doc.text(employee.name || "-", 32, 25);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(7);

  doc.text(`Employee ID: ${employee.id}`, 32, 30);
  doc.text(`Department: ${employee.department || "-"}`, 32, 34.5);
  doc.text(`Designation: ${employee.designation || "-"}`, 32, 39);
  doc.text(`Email: ${employee.email || "-"}`, 32, 43.5);
  doc.text(`Phone: ${employee.phone || "-"}`, 32, 48.5);

  doc.setFillColor(239, 246, 255);
  doc.rect(0, 52, 100, 8, "F");

  doc.setTextColor(30, 64, 175);
  doc.setFontSize(6);
  doc.text("AUTHORIZED EMPLOYEE", 5, 56);

  const fileName = (employee.name || "Employee")
    .replace(/[^a-z0-9]/gi, "_");

  doc.save(`${fileName}_ID_Card.pdf`);
};


  return (
    <div>
      <div className="id-card">
        <div className="id-card-header">
          <h2>COMPANY NAME</h2>
          <p>EMPLOYEE IDENTITY CARD</p>
        </div>

        <div className="id-card-body">
          <div className="id-card-photo">
           {employee.photo ? (
          <img
           src={`http://localhost:8080/uploads/employees/${employee.photo}`}
           alt={employee.name}
           />
          ) : (
          employee.name?.charAt(0).toUpperCase()
        )}
    </div>

          <div className="id-card-details">
            <h3>{employee.name}</h3>
            <p><strong>Employee ID:</strong> {employee.id}</p>
            <p><strong>Department:</strong> {employee.department}</p>
            <p><strong>Designation:</strong> {employee.designation}</p>
            <p><strong>Email:</strong> {employee.email}</p>
            <p><strong>Phone:</strong> {employee.phone || "Not provided"}</p>
          </div>
        </div>

        <div className="id-card-footer">
          <span>AUTHORIZED EMPLOYEE</span>
          <span>EMPLOYEE CARD</span>
        </div>
      </div>

      <div className="id-card-actions">
        <button onClick={downloadIDCard}>
          Download ID Card PDF
        </button>
      </div>
    </div>
  );
}

export default EmployeeIDCard;
