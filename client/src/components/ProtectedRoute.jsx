import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center text-muted font-body">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-line border-t-accent rounded-full animate-spin"></div>
          <span className="text-sm">Verifying authentication session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
