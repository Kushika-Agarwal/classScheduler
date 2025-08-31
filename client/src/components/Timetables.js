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
  Alert,
} from "react-bootstrap";
import { Plus, Eye, Trash2, RefreshCw } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const Timetables = () => {
  const [timetables, setTimetables] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTimetable, setSelectedTimetable] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    class: "",
    name: "",
    version: 1,
    teacherConstraints: [], // [{ teacherId, maxLecturesPerDay }]
  });

  useEffect(() => {
    fetchData();
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await axios.get("/api/teachers");
      setTeachers(response.data);
      // Initialize teacherConstraints in formData if not set
      setFormData((prev) => ({
        ...prev,
        teacherConstraints: response.data.map((t) => ({
          teacherId: t._id,
          maxLecturesPerDay: t.maxLecturesPerDay,
        })),
      }));
    } catch (error) {
      toast.error("Failed to fetch teachers");
    }
  };

  const fetchData = async () => {
    try {
      const [timetablesRes, classesRes] = await Promise.all([
        axios.get("/api/timetables"),
        axios.get("/api/classes"),
      ]);
      setTimetables(timetablesRes.data);
      setClasses(classesRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    }
  };

  const handleTeacherConstraintChange = (teacherId, value) => {
    setFormData((prev) => ({
      ...prev,
      teacherConstraints: prev.teacherConstraints.map((tc) =>
        tc.teacherId === teacherId ? { ...tc, maxLecturesPerDay: value } : tc
      ),
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.class) {
      toast.error("Please select a class");
      return;
    }
  
    setGenerating(true);
    try {
      const selectedClass = classes.find((c) => c._id === formData.class);
  
      const payload = {
        classes: [selectedClass],  // backend expects array
        teachers: teachers,        // already fetched in useEffect
        subjects: selectedClass.subjects || [], // adjust if subjects are separate API
        constraints: {
          teacherConstraints: formData.teacherConstraints,
          maxConsecutiveSubjects: selectedClass?.constraints?.maxConsecutiveSubjects || 2,
          preferredSubjectOrder: selectedClass?.constraints?.preferredSubjectOrder || [],
          avoidConsecutiveSubjects: selectedClass?.constraints?.avoidConsecutiveSubjects || [],
        },
        name: formData.name,
        version: formData.version,
        classId: selectedClass._id,
      };
  
      const response = await axios.post("/api/timetables/generate", payload);
  
      if (response.data.success) {
        toast.success("Timetable generated successfully!");
        setShowGenerateModal(false);
        resetForm();
        fetchData();
      } else {
        toast.error(response.data.error || "Failed to generate timetable");
        console.error("Generate timetable failed:", response.data.error );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to generate timetable"
      );
      console.error("Generate timetable failed:", error);
    } finally {
      setGenerating(false);
    }
  };
  

  const handleView = (timetable) => {
    setSelectedTimetable(timetable);
    setShowViewModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this timetable?")) {
      try {
        await axios.delete(`/api/timetables/${id}`);
        toast.success("Timetable deleted successfully");
        fetchData();
      } catch (error) {
        toast.error("Failed to delete timetable");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      class: "",
      name: "",
      version: 1,
      teacherConstraints: [],
    });
  };

  const renderTimetableGrid = (timetable) => {
    if (!timetable.schedule) return null;
    
    // Check if we have the new format (with classId as key)
    const classId = timetable.class?._id;
    const scheduleData = classId && timetable.schedule[classId] ? timetable.schedule[classId] : timetable.schedule;
    
    // If schedule is empty or only has _id property, show message
    if (!scheduleData || (Object.keys(scheduleData).length === 1 && scheduleData._id)) {
      return (
        <Alert variant="info">
          No subjects have been assigned to this class. Please add subjects and assignments for this class to generate a complete timetable.
        </Alert>
      );
    }
    
    // Get all days and periods from the schedule keys (format: "day-period")
    const scheduleEntries = Object.entries(scheduleData).filter(([key]) => key !== '_id');
    
    // Extract unique days and periods
    const dayPeriodMap = new Map();
    scheduleEntries.forEach(([key]) => {
      if (key.includes('-')) {
        const [day, period] = key.split('-');
        if (!dayPeriodMap.has(parseInt(day))) {
          dayPeriodMap.set(parseInt(day), new Set());
        }
        dayPeriodMap.get(parseInt(day)).add(parseInt(period));
      }
    });
    
    // Sort days and get max periods
    const days = Array.from(dayPeriodMap.keys()).sort((a, b) => a - b);
    const maxPeriods = Math.max(
      ...Array.from(dayPeriodMap.values()).map(periods => Math.max(...periods) + 1),
      0
    );
    
    // Day names mapping
    const dayNames = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday'
    ];
    
    return (
      <div
        className="timetable-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `100px repeat(${days.length}, 1fr)`,
          gridTemplateRows: `50px repeat(${maxPeriods}, 80px)`,
          gap: '1px',
          border: '1px solid #dee2e6',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        {/* Header row */}
        <div
          className="timetable-cell"
          style={{ fontWeight: "bold", backgroundColor: "#e9ecef", padding: '10px', textAlign: 'center' }}
        >
          Period
        </div>
        {days.map((day) => (
          <div
            key={day}
            className="timetable-cell"
            style={{ fontWeight: "bold", backgroundColor: "#e9ecef", padding: '10px', textAlign: 'center' }}
          >
            {dayNames[day] || `Day ${day}`}
          </div>
        ))}

        {/* Data rows */}
        {Array.from({ length: maxPeriods }, (_, periodIndex) => {
          return (
            <React.Fragment key={periodIndex}>
              <div
                className="timetable-cell"
                style={{ fontWeight: "bold", backgroundColor: "#f8f9fa", padding: '10px', textAlign: 'center' }}
              >
                {periodIndex + 1}
              </div>
              {days.map((day) => {
                const key = `${day}-${periodIndex}`;
                const slot = scheduleData[key];
                return (
                  <div
                    key={`${day}-${periodIndex}`}
                    className="timetable-cell"
                    style={{ 
                      padding: '10px', 
                      textAlign: 'center',
                      backgroundColor: slot ? (slot.subject ? '#f0f7ff' : '#f8f8f8') : '#ffffff',
                      border: '1px solid #dee2e6'
                    }}
                  >
                    {slot ? (
                      slot.subject ? (
                        <>
                          <div style={{ fontWeight: 600, marginBottom: '5px' }}>
                            {slot.subject?.name || "N/A"}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                            {slot.teacher?.name || "N/A"}
                          </div>
                        </>
                      ) : (
                        <span className="text-muted">Empty</span>
                      )
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Timetables</h1>
        <Button variant="primary" onClick={() => setShowGenerateModal(true)}>
          <Plus className="me-2" size={18} />
          Generate Timetable
        </Button>
      </div>

      <Card>
        <Card.Header>Timetable List</Card.Header>
        <Card.Body>
          <Table responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Class</th>
                <th>Version</th>
                <th>Generated</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {timetables.map((timetable) => (
                <tr key={timetable._id}>
                  <td>{timetable.name}</td>
                  <td>{timetable.class.name}</td>
                  <td>{timetable.version}</td>
                  <td>
                    {new Date(
                      timetable.metadata?.generatedAt
                    ).toLocaleDateString()}
                  </td>
                  <td>
                    <Badge bg={timetable.isActive ? "success" : "secondary"}>
                      {timetable.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-1"
                      onClick={() => handleView(timetable)}
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(timetable._id)}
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

      {/* Generate Timetable Modal */}
      <Modal
        show={showGenerateModal}
        onHide={() => setShowGenerateModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Generate New Timetable</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleGenerate}>
          <Modal.Body>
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
            <Form.Group className="mb-3">
              <Form.Label>Timetable Name</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter timetable name"
                required
              />
            </Form.Group>
            <Alert variant="info">
              <strong>Note:</strong> The system will use the backtracking
              algorithm to generate a conflict-free timetable based on teacher
              availability, class constraints, and assignment requirements.
            </Alert>

            <div
              style={{
                border: "1px solid #eee",
                borderRadius: 6,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <h5>Teacher Constraints</h5>
              {teachers.map((teacher) => (
                <Row key={teacher._id} className="align-items-center mb-2">
                  <Col md={5}>
                    <b>{teacher.name}</b>
                  </Col>
                  <Col md={5}>
                    <Form.Label visuallyHidden>Max Lectures/Day</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      max={teacher.maxLecturesPerWeek || 10}
                      value={
                        (formData.teacherConstraints || []).find(
                          (tc) => tc.teacherId === teacher._id
                        )?.maxLecturesPerDay || teacher.maxLecturesPerDay
                      }
                      onChange={(e) =>
                        handleTeacherConstraintChange(
                          teacher._id,
                          Number(e.target.value)
                        )
                      }
                      placeholder="Max lectures per day"
                    />
                  </Col>
                  <Col md={2}>
                    <span style={{ fontSize: 12, color: "#888" }}>/ day</span>
                  </Col>
                </Row>
              ))}
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowGenerateModal(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={generating}>
              {generating ? (
                <>
                  <RefreshCw className="me-2 spin" size={16} />
                  Generating...
                </>
              ) : (
                "Generate Timetable"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* View Timetable Modal */}
      <Modal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        size="xl"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedTimetable?.name} - {selectedTimetable?.class?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTimetable && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Version:</strong> {selectedTimetable.version}
                </Col>
                <Col md={6}>
                  <strong>Generated:</strong>{" "}
                  {new Date(
                    selectedTimetable.metadata?.generatedAt
                  ).toLocaleString()}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Algorithm:</strong>{" "}
                  {selectedTimetable.metadata?.algorithm}
                </Col>
                <Col md={6}>
                  <strong>Generation Time:</strong>{" "}
                  {selectedTimetable.metadata?.generationTime}ms
                </Col>
              </Row>

              {selectedTimetable.metadata?.conflicts?.length > 0 && (
                <Alert variant="warning" className="mb-3">
                  <strong>Conflicts Found:</strong>
                  <ul className="mb-0 mt-2">
                    {selectedTimetable.metadata.conflicts.map(
                      (conflict, index) => (
                        <li key={index}>{conflict}</li>
                      )
                    )}
                  </ul>
                </Alert>
              )}

              {selectedTimetable.metadata?.warnings?.length > 0 && (
                <Alert variant="info" className="mb-3">
                  <strong>Warnings:</strong>
                  <ul className="mb-0 mt-2">
                    {selectedTimetable.metadata.warnings.map(
                      (warning, index) => (
                        <li key={index}>{warning}</li>
                      )
                    )}
                  </ul>
                </Alert>
              )}

              <div className="mt-4">
                {renderTimetableGrid(selectedTimetable)}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowViewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Timetables;
