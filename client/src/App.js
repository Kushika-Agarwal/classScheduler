import React from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navigation from "./components/Navigation";
import Dashboard from "./components/Dashboard";
import Teachers from "./components/Teachers";
import Classes from "./components/Classes";
import Subjects from "./components/Subjects";
import Assignments from "./components/Assignments";
import Timetables from "./components/Timetables";

import "./App.css";

function App() {
  return (
    <div className="App">
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-2 p-0">
            <Navigation />
          </div>
          <div className="col-md-10 main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/assignments" element={<Assignments />} />
              <Route path="/timetables" element={<Timetables />} />
            </Routes>
          </div>
        </div>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
