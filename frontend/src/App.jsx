import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import PatientDetails from './components/PatientDetails';
import './index.css';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('access_token');
  return token ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/patients/:id"
        element={
          <PrivateRoute>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
              <PatientDetails />
            </div>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
