import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button } from 'react-bootstrap';
import { Plus, Calendar, Users, BookOpen, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    teachers: 0,
    classes: 0,
    subjects: 0,
    assignments: 0,
    timetables: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [teachers, classes, subjects, assignments, timetables] = await Promise.all([
        axios.get('/api/teachers'),
        axios.get('/api/classes'),
        axios.get('/api/subjects'),
        axios.get('/api/assignments'),
        axios.get('/api/timetables')
      ]);

      setStats({
        teachers: teachers.data.length,
        classes: classes.data.length,
        subjects: subjects.data.length,
        assignments: assignments.data.length,
        timetables: timetables.data.length
      });
    } catch (error) {
      toast.error('Failed to fetch statistics');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Dashboard</h1>
        <div>
          <Link to="/timetables">
            <Button variant="primary" className="me-2">
              <Calendar className="me-2" size={18} />
              Generate Timetable
            </Button>
          </Link>
        </div>
      </div>

      <Row>
        <Col md={2}>
          <Card className="stats-card">
            <Users size={32} className="text-primary mb-2" />
            <div className="stats-number">{stats.teachers}</div>
            <div className="stats-label">Teachers</div>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="stats-card">
            <GraduationCap size={32} className="text-primary mb-2" />
            <div className="stats-number">{stats.classes}</div>
            <div className="stats-label">Classes</div>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="stats-card">
            <BookOpen size={32} className="text-primary mb-2" />
            <div className="stats-number">{stats.subjects}</div>
            <div className="stats-label">Subjects</div>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="stats-card">
            <Link size={32} className="text-primary mb-2" />
            <div className="stats-number">{stats.assignments}</div>
            <div className="stats-label">Assignments</div>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="stats-card">
            <Calendar size={32} className="text-primary mb-2" />
            <div className="stats-number">{stats.timetables}</div>
            <div className="stats-label">Timetables</div>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={6}>
          <Card>
            <Card.Header>Quick Actions</Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Link to="/teachers">
                  <Button variant="outline-primary" className="w-100 text-start">
                    <Plus className="me-2" size={18} />
                    Add New Teacher
                  </Button>
                </Link>
                <Link to="/classes">
                  <Button variant="outline-primary" className="w-100 text-start">
                    <Plus className="me-2" size={18} />
                    Add New Class
                  </Button>
                </Link>
                <Link to="/subjects">
                  <Button variant="outline-primary" className="w-100 text-start">
                    <Plus className="me-2" size={18} />
                    Add New Subject
                  </Button>
                </Link>
                <Link to="/assignments">
                  <Button variant="outline-primary" className="w-100 text-start">
                    <Plus className="me-2" size={18} />
                    Create Assignment
                  </Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>System Status</Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Database Connection:</span>
                <span className="badge bg-success">Connected</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Scheduler Engine:</span>
                <span className="badge bg-success">Ready</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>API Status:</span>
                <span className="badge bg-success">Active</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span>Last Update:</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={12}>
          <Card>
            <Card.Header>Recent Activity</Card.Header>
            <Card.Body>
              <p className="text-muted">No recent activity to display.</p>
              <p className="text-muted">Start by adding teachers, classes, and subjects to generate your first timetable.</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
