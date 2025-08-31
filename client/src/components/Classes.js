import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Card, Row, Col } from 'react-bootstrap';
import { Plus, Edit, Trash2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    daysPerWeek: 5,
    periodsPerDay: 7,
    breakPeriods: [],
    constraints: {
      maxConsecutiveSubjects: 2,
      preferredSubjectOrder: [],
      avoidConsecutiveSubjects: []
    }
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes');
      setClasses(response.data);
    } catch (error) {
      toast.error('Failed to fetch classes');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClass) {
        await axios.patch(`/api/classes/${editingClass._id}`, formData);
        toast.success('Class updated successfully');
      } else {
        await axios.post('/api/classes', formData);
        toast.success('Class created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchClasses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (classData) => {
    setEditingClass(classData);
    setFormData({
      name: classData.name,
      daysPerWeek: classData.daysPerWeek,
      periodsPerDay: classData.periodsPerDay,
      breakPeriods: classData.breakPeriods || [],
      constraints: classData.constraints || { maxConsecutiveSubjects: 2 }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        await axios.delete(`/api/classes/${id}`);
        toast.success('Class deleted successfully');
        fetchClasses();
      } catch (error) {
        toast.error('Failed to delete class');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      daysPerWeek: 5,
      periodsPerDay: 7,
      breakPeriods: [],
      constraints: { maxConsecutiveSubjects: 2 }
    });
    setEditingClass(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Classes</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus className="me-2" size={18} />
          Add Class
        </Button>
      </div>

      <Card>
        <Card.Header>Class List</Card.Header>
        <Card.Body>
          <Table responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Days/Week</th>
                <th>Periods/Day</th>
                <th>Max Consecutive</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map(classData => (
                <tr key={classData._id}>
                  <td>{classData.name}</td>
                  <td>{classData.daysPerWeek}</td>
                  <td>{classData.periodsPerDay}</td>
                  <td>{classData.constraints?.maxConsecutiveSubjects || 2}</td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-1" onClick={() => handleEdit(classData)}>
                      <Edit size={16} />
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(classData._id)}>
                      <Trash2 size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingClass ? 'Edit Class' : 'Add Class'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Class Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Days Per Week</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="7"
                    value={formData.daysPerWeek}
                    onChange={(e) => setFormData({...formData, daysPerWeek: parseInt(e.target.value)})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Periods Per Day</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="10"
                    value={formData.periodsPerDay}
                    onChange={(e) => setFormData({...formData, periodsPerDay: parseInt(e.target.value)})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Consecutive Subjects</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    max="5"
                    value={formData.constraints.maxConsecutiveSubjects}
                    onChange={(e) => setFormData({
                      ...formData,
                      constraints: {...formData.constraints, maxConsecutiveSubjects: parseInt(e.target.value)}
                    })}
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
              {editingClass ? 'Update' : 'Create'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Classes;
