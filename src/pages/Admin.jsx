"use client"
import InvitationCodeManager from "../components/Admin/InvitationCodeManager"
import { useAuth } from "../contexts/AuthContext"
import ProtectedRoute from "../components/ProtectedRoute"

const Admin = () => {
  const { userProfile } = useAuth()

  if (userProfile?.role !== "admin") {
    return (
      <ProtectedRoute allowedRoles={["admin"]}>
        <div className="flex flex-col items-center justify-center h-full p-6">
          <h1 className="text-3xl font-bold text-error mb-4">Access Denied</h1>
          <p className="text-lg text-base-content/70">You do not have permission to view this page.</p>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">Admin Panel</h1>
      <p className="text-base-content/70">Manage system-wide settings and user access.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Example Admin Card 1 */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title">System Overview</h2>
            <p>Monitor overall system health and performance.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-secondary">View Logs</button>
            </div>
          </div>
        </div>

        {/* Example Admin Card 2 */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title">User Management</h2>
            <p>Manage user roles, permissions, and accounts.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-secondary">Manage Users</button>
            </div>
          </div>
        </div>
      </div>

      {/* Invitation Code Manager */}
      <InvitationCodeManager />
    </div>
  )
}

export default Admin
