import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Card,
  Row,
  Col,
  Badge,
} from "react-bootstrap";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    subjects: [],
    availability: {
      days: [],
      periods: [],
    },
    maxLecturesPerDay: 5,
    maxLecturesPerWeek: 25,
    breakRequirement: 1,
    preferences: {
      preferredDays: [],
      preferredPeriods: [],
      avoidDays: [],
      avoidPeriods: [],
    },
  });

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  useEffect(() => {
    fetchTeachers();
    fetchSubjects();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await axios.get("/api/teachers");
      console.log("Fetched teachers:", response.data);
      setTeachers(response.data);
    } catch (error) {
      toast.error("Failed to fetch teachers");
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get("/api/subjects");
      console.log("Fetched subjects:", response.data);
      setSubjects(response.data);
    } catch (error) {
      toast.error("Failed to fetch subjects");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeacher) {
        await axios.patch(`/api/teachers/${editingTeacher._id}`, formData);
        toast.success("Teacher updated successfully");
      } else {
        await axios.post("/api/teachers", formData);
        toast.success("Teacher created successfully");
      }
      setShowModal(false);
      resetForm();
      fetchTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      subjects: Array.isArray(teacher.subjects)
        ? teacher.subjects.map((s) => s._id || s)
        : [],
      availability: teacher.availability,
      maxLecturesPerDay: teacher.maxLecturesPerDay,
      maxLecturesPerWeek: teacher.maxLecturesPerWeek,
      breakRequirement: teacher.breakRequirement,
      preferences: teacher.preferences,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this teacher?")) {
      try {
        await axios.delete(`/api/teachers/${id}`);
        toast.success("Teacher deleted successfully");
        fetchTeachers();
      } catch (error) {
        toast.error("Failed to delete teacher");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      subjects: [],
      availability: { days: [], periods: [] },
      maxLecturesPerDay: 5,
      maxLecturesPerWeek: 25,
      breakRequirement: 1,
      preferences: {
        preferredDays: [],
        preferredPeriods: [],
        avoidDays: [],
        avoidPeriods: [],
      },
    });
    setEditingTeacher(null);
  };

  const toggleArrayItem = (array, item) => {
    if (array.includes(item)) {
      return array.filter((i) => i !== item);
    } else {
      return [...array, item];
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Teachers</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus className="me-2" size={18} />
          Add Teacher
        </Button>
      </div>

      <Card>
        <Card.Header>Teacher List</Card.Header>
        <Card.Body>
          <Table responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Subjects</th>
                <th>Availability (Days)</th>
                <th>Availability (Periods)</th>
                <th>Daily Limit</th>
                <th>Weekly Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(teachers || []).map((teacher) => (
                <tr key={teacher._id}>
                  <td>{teacher.name}</td>
                  <td>
                    {(teacher.subjects || []).map((subject, idx) => (
                      <Badge
                        key={subject._id || subject || idx}
                        bg="primary"
                        className="me-1"
                      >
                        {/* Show subject name if populated, else show ID */}
                        {typeof subject === "object"
                          ? subject.name || subject._id
                          : subject}
                      </Badge>
                    ))}
                  </td>
                  <td>
                    {(teacher.availability && teacher.availability.days
                      ? teacher.availability.days
                      : []
                    ).map((day, idx) => (
                      <Badge key={day + idx} bg="info" className="me-1">
                        {day}
                      </Badge>
                    ))}
                  </td>
                  <td>
                    {(teacher.availability && teacher.availability.periods
                      ? teacher.availability.periods
                      : []
                    ).map((period, idx) => (
                      <Badge key={period + idx} bg="secondary" className="me-1">
                        {period}
                      </Badge>
                    ))}
                  </td>
                  <td>{teacher.maxLecturesPerDay ?? ""}</td>
                  <td>{teacher.maxLecturesPerWeek ?? ""}</td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-1"
                      onClick={() => handleEdit(teacher)}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(teacher._id)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Debug: Show raw teachers data */}
      <div
        style={{
          background: "#f8f9fa",
          padding: "1em",
          marginTop: "1em",
          borderRadius: "4px",
          fontSize: "0.9em",
        }}
      >
        <strong>Debug: Teachers Data</strong>
        <pre style={{ margin: 0 }}>{JSON.stringify(teachers, null, 2)}</pre>
      </div>
    </>
  );
};

export default Teachers;
