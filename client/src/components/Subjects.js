import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Card, Row, Col, Badge } from 'react-bootstrap';
import { Plus, Edit, Trash2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'Core',
    difficulty: 'Medium',
    preferredPeriods: [],
    avoidPeriods: []
  });

  const categories = ['Core', 'Elective', 'Practical', 'Theory'];
  const difficulties = ['Easy', 'Medium', 'Hard'];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get('/api/subjects');
      setSubjects(response.data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSubject) {
        await axios.patch(`/api/subjects/${editingSubject._id}`, formData);
        toast.success('Subject updated successfully');
      } else {
        await axios.post('/api/subjects', formData);
        toast.success('Subject created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      code: subject.code,
      category: subject.category,
      difficulty: subject.difficulty,
      preferredPeriods: subject.preferredPeriods || [],
      avoidPeriods: subject.avoidPeriods || []
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      try {
        await axios.delete(`/api/subjects/${id}`);
        toast.success('Subject deleted successfully');
        fetchSubjects();
      } catch (error) {
        toast.error('Failed to delete subject');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      category: 'Core',
      difficulty: 'Medium',
      preferredPeriods: [],
      avoidPeriods: []
    });
    setEditingSubject(null);
  };

  const togglePeriod = (period, type) => {
    const field = type === 'prefer' ? 'preferredPeriods' : 'avoidPeriods';
    const currentPeriods = formData[field];
    if (currentPeriods.includes(period)) {
      setFormData({...formData, [field]: currentPeriods.filter(p => p !== period)});
    } else {
      setFormData({...formData, [field]: [...currentPeriods, period]});
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Subjects</h1>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus className="me-2" size={18} />
          Add Subject
        </Button>
      </div>

      <Card>
        <Card.Header>Subject List</Card.Header>
        <Card.Body>
          <Table responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Category</th>
                <th>Difficulty</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map(subject => (
                <tr key={subject._id}>
                  <td>{subject.name}</td>
                  <td><Badge bg="secondary">{subject.code}</Badge></td>
                  <td><Badge bg="info">{subject.category}</Badge></td>
                  <td>
                    <Badge bg={subject.difficulty === 'Hard' ? 'danger' : subject.difficulty === 'Medium' ? 'warning' : 'success'}>
                      {subject.difficulty}
                    </Badge>
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-1" onClick={() => handleEdit(subject)}>
                      <Edit size={16} />
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(subject._id)}>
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
          <Modal.Title>{editingSubject ? 'Edit Subject' : 'Add Subject'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subject Name</Form.Label>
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
                  <Form.Label>Subject Code</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Difficulty</Form.Label>
                  <Form.Select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                    required
                  >
                    {difficulties.map(diff => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Preferred Periods</Form.Label>
                  <div className="d-flex flex-wrap gap-1">
                    {periods.map(period => (
                      <Form.Check
                        key={period}
                        type="checkbox"
                        label={period}
                        checked={formData.preferredPeriods.includes(period)}
                        onChange={() => togglePeriod(period, 'prefer')}
                        inline
                      />
                    ))}
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Avoid Periods</Form.Label>
                  <div className="d-flex flex-wrap gap-1">
                    {periods.map(period => (
                      <Form.Check
                        key={period}
                        type="checkbox"
                        label={period}
                        checked={formData.avoidPeriods.includes(period)}
                        onChange={() => togglePeriod(period, 'avoid')}
                        inline
                      />
                    ))}
                  </div>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingSubject ? 'Update' : 'Create'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Subjects;
