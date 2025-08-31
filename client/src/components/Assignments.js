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
import { Plus, Edit, Trash2, ToggleRight, ToggleLeft } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formData, setFormData] = useState({
    class: "",
    subject: "",
    teacher: "",
    weeklyLectures: 1,
    priority: "Medium",
    constraints: {
      preferredDays: [],
      preferredPeriods: [],
      avoidDays: [],
      avoidPeriods: [],
      consecutiveLimit: 2,
    },
  });

  const priorities = ["High", "Medium", "Low"];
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
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, classesRes, subjectsRes, teachersRes] =
        await Promise.all([
          axios.get("/api/assignments"),
          axios.get("/api/classes"),
          axios.get("/api/subjects"),
          axios.get("/api/teachers"),
        ]);
      setAssignments(assignmentsRes.data);
      setClasses(classesRes.data);
      setSubjects(subjectsRes.data);
      setTeachers(teachersRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAssignment) {
        await axios.patch(`/api/assignments/${editingAssignment._id}`, {
          ...formData,
          classId: formData.class,
        });
        toast.success("Assignment updated successfully");
      } else {
        await axios.post("/api/assignments", {
          ...formData,
          classId: formData.class,
        });
        toast.success("Assignment created successfully");
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      class:
        assignment.classId?._id ||
        assignment.class?._id ||
        assignment.classId ||
        assignment.class,
      subject: assignment.subject._id || assignment.subject,
      teacher: assignment.teacher._id || assignment.teacher,
      weeklyLectures: assignment.weeklyLectures,
      priority: assignment.priority,
      constraints: assignment.constraints || { consecutiveLimit: 2 },
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        await axios.delete(`/api/assignments/${id}`);
        toast.success("Assignment deleted successfully");
        fetchData();
      } catch (error) {
        toast.error("Failed to delete assignment");
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(`/api/assignments/${id}/toggle`);
      toast.success(
        `Assignment ${currentStatus ? "deactivated" : "activated"} successfully`
      );
      fetchData();
    } catch (error) {
      toast.error("Failed to toggle assignment status");
    }
  };

  const resetForm = () => {
    setFormData({
      class: "",
      subject: "",
      teacher: "",
      weeklyLectures: 1,
      priority: "Medium",
      constraints: { consecutiveLimit: 2 },
    });
    setEditingAssignment(null);
  };

  const toggleArrayItem = (array, item) => {
    if (array.includes(item)) {
      return array.filter((i) => i !== item);
    } else {
      return [...array, item];
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Assignments</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus className="me-2" size={18} />
          Create Assignment
        </Button>
      </div>

      <Card>
        <Card.Header>Assignment List</Card.Header>
        <Card.Body>
          <Table responsive>
            <thead>
              <tr>
                <th>Class</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Weekly Lectures</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment._id}>
                  <td>{assignment.classId?.name || assignment.class?.name || "N/A"}</td>
                  <td>{assignment.subject?.name || "N/A"}</td>
                  <td>{assignment.teacher?.name || "N/A"}</td>
                  <td>{assignment.weeklyLectures}</td>
                  <td>
                    <Badge
                      bg={
                        assignment.priority === "High"
                          ? "danger"
                          : assignment.priority === "Medium"
                          ? "warning"
                          : "success"
                      }
                    >
                      {assignment.priority}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={assignment.isActive ? "success" : "secondary"}>
                      {assignment.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-1"
                      onClick={() => handleEdit(assignment)}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      variant="outline-warning"
                      size="sm"
                      className="me-1"
                      onClick={() =>
                        handleToggleStatus(assignment._id, assignment.isActive)
                      }
                    >
                      {assignment.isActive ? (
                        <ToggleLeft size={16} />
                      ) : (
                        <ToggleRight size={16} />
                      )}
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(assignment._id)}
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

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAssignment ? "Edit Assignment" : "Create Assignment"}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Class</Form.Label>
                  <Form.Select
                    value={formData.class}
                    onChange={(e) =>
                      setFormData({ ...formData, class: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Class</option>
                    {classes.map((classData) => (
                      <option key={classData._id} value={classData._id}>
                        {classData.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Subject</Form.Label>
                  <Form.Select
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Teacher</Form.Label>
                  <Form.Select
                    value={formData.teacher}
                    onChange={(e) =>
                      setFormData({ ...formData, teacher: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher._id} value={teacher._id}>
                        {teacher.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Weekly Lectures</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="20"
                    value={formData.weeklyLectures}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        weeklyLectures: parseInt(e.target.value),
                      })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    required
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Consecutive Limit</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="5"
                    value={formData.constraints.consecutiveLimit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        constraints: {
                          ...formData.constraints,
                          consecutiveLimit: parseInt(e.target.value),
                        },
                      })
                    }
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingAssignment ? "Update" : "Create"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Assignments;
