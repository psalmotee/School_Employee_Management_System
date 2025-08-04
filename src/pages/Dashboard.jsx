"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { useEmployees } from "../hooks/useEmployees"
import { useLeaveRequests } from "../hooks/useLeaveRequests"
import { useDepartments } from "../hooks/useDepartments"
import { Users, Building2, CheckCircle, Hourglass, User, Mail, Briefcase } from "lucide-react"

const Dashboard = () => {
  const { userProfile, loading: authLoading } = useAuth()
  const { employees, loading: employeesLoading } = useEmployees(userProfile?.role, userProfile?.departmentId)
  const { leaveRequests, loading: leaveRequestsLoading } = useLeaveRequests(
    userProfile?.role,
    userProfile?.uid,
    userProfile?.departmentId,
  )
  const { departments, loading: departmentsLoading } = useDepartments()

  const [dashboardStats, setDashboardStats] = useState({
    totalEmployees: 0,
    pendingLeaveRequests: 0,
    approvedLeaveRequests: 0,
    totalDepartments: 0,
  })

  useEffect(() => {
    if (!employeesLoading && !leaveRequestsLoading && !departmentsLoading) {
      const totalEmployees = employees.length
      const pendingLeaveRequests = leaveRequests.filter((req) => req.status === "pending").length
      const approvedLeaveRequests = leaveRequests.filter((req) => req.status === "approved").length
      const totalDepartments = departments.length

      setDashboardStats({
        totalEmployees,
        pendingLeaveRequests,
        approvedLeaveRequests,
        totalDepartments,
      })
    }
  }, [employees, leaveRequests, departments, employeesLoading, leaveRequestsLoading, departmentsLoading])

  if (authLoading || employeesLoading || leaveRequestsLoading || departmentsLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (!userProfile) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <h1 className="text-3xl font-bold text-warning mb-4">Profile Not Loaded</h1>
        <p className="text-lg text-base-content/70">Your user profile could not be loaded. Please try again later.</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">Welcome, {userProfile.name}!</h1>
      <p className="text-base-content/70">Your role: {userProfile.role}</p>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-figure text-primary">
              <Users className="h-8 w-8" />
            </div>
            <div className="stat-title">Total Employees</div>
            <div className="stat-value text-primary">{dashboardStats.totalEmployees}</div>
            <div className="stat-desc">All active staffs</div>
          </div>
        </div>

        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-figure text-secondary">
              <Hourglass className="h-8 w-8" />
            </div>
            <div className="stat-title">Pending Leave</div>
            <div className="stat-value text-secondary">{dashboardStats.pendingLeaveRequests}</div>
            <div className="stat-desc">Awaiting approval</div>
          </div>
        </div>

        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-figure text-success">
              <CheckCircle className="h-8 w-8" />
            </div>
            <div className="stat-title">Approved Leave</div>
            <div className="stat-value text-success">{dashboardStats.approvedLeaveRequests}</div>
            <div className="stat-desc">Approved this month</div>
          </div>
        </div>

        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-figure text-info">
              <Building2 className="h-8 w-8" />
            </div>
            <div className="stat-title">Departments</div>
            <div className="stat-value text-info">{dashboardStats.totalDepartments}</div>
            <div className="stat-desc">Organizational units</div>
          </div>
        </div>
      </div>

      {/* Quick Actions / Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title">Your Information</h2>
            <div className="space-y-2">
              <p className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Name: {userProfile.name}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Email: {userProfile.email}
              </p>
              <p className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Role: {userProfile.role}
              </p>
              {userProfile.departmentId && (
                <p className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Department: {departments.find((d) => d.id === userProfile.departmentId)?.name || "N/A"}
                </p>
              )}
            </div>
            <div className="card-actions justify-end">
              <button className="btn btn-primary" onClick={() => (window.location.href = "/profile")}>
                View Full Profile
              </button>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title">Recent Leave Requests</h2>
            {leaveRequests.length === 0 ? (
              <p className="text-base-content/60">No recent leave requests.</p>
            ) : (
              <ul className="space-y-2">
                {leaveRequests.slice(0, 5).map((request) => (
                  <li key={request.id} className="flex items-center justify-between">
                    <span>
                      {request.employeeName} - {request.leaveType} ({request.days} days)
                    </span>
                    <span
                      className={`badge ${
                        request.status === "approved"
                          ? "badge-success"
                          : request.status === "pending"
                            ? "badge-info"
                            : "badge-error"
                      }`}
                    >
                      {request.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="card-actions justify-end">
              <button className="btn btn-secondary" onClick={() => (window.location.href = "/leave-requests")}>
                View All Requests
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
