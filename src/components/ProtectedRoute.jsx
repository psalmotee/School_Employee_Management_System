"use client"
import { Navigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, loading, userProfile } = useAuth()

  if (loading) {
    // Still checking auth status, render a loading indicator
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <p className="ml-3 text-lg text-base-content">Authenticating...</p>
      </div>
    )
  }

  if (!currentUser) {
    // Not authenticated, redirect to login
    return <Navigate to="/login" replace />
  }

  if (!userProfile) {
    // User is authenticated but profile not loaded/found, might be a new user or data issue
    // You might want a different handling here, e.g., a setup page or a more specific error
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-200">
        <span className="loading loading-spinner loading-lg text-warning"></span>
        <p className="ml-3 text-lg text-base-content">Loading user profile...</p>
      </div>
    )
  }

  if (allowedRoles && !allowedRoles.includes(userProfile.role)) {
    // User's role is not allowed, redirect to dashboard or an unauthorized page
    return <Navigate to="/dashboard" replace /> // Or a specific /unauthorized page
  }

  return <>{children}</>
}

export default ProtectedRoute
