import React from "react";
import { NavLink } from "react-router-dom";
import {
  Calendar,
  Users,
  BookOpen,
  GraduationCap,
  Link,
  Home,
} from "lucide-react";

const Navigation = () => {
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <NavLink className="navbar-brand" to="/">
            <Calendar className="me-2" size={24} />
            Class Scheduler
          </NavLink>
        </div>
      </nav>

      <div className="row bg-dark navbar-dark">
        <div className="col-md-2">
          <div className="sidebar">
            <nav className="nav flex-column">
              <NavLink className="nav-link" to="/" end>
                <Home className="me-2" size={18} />
                Dashboard
              </NavLink>
              <NavLink className="nav-link" to="/teachers">
                <Users className="me-2" size={18} />
                Teachers
              </NavLink>
              <NavLink className="nav-link" to="/classes">
                <GraduationCap className="me-2" size={18} />
                Classes
              </NavLink>
              <NavLink className="nav-link" to="/subjects">
                <BookOpen className="me-2" size={18} />
                Subjects
              </NavLink>
              <NavLink className="nav-link" to="/assignments">
                <Link className="me-2" size={18} />
                Assignments
              </NavLink>
              <NavLink className="nav-link" to="/timetables">
                <Calendar className="me-2" size={18} />
                Timetables
              </NavLink>
            </nav>
          </div>
        </div>
        {/* Main content is rendered in App.js, so nothing here */}
      </div>
    </>
  );
};

const Routes = () => {
  return null; // This will be handled by React Router
};

export default Navigation;
