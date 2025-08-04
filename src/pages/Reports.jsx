"use client"
import { BarChart2, Users, CalendarDays, Building2 } from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import ProtectedRoute from "../components/ProtectedRoute"

const Reports = () => {
  const { userProfile } = useAuth()

  if (userProfile?.role !== "admin" && userProfile?.role !== "manager") {
    return (
      <ProtectedRoute allowedRoles={["admin", "manager"]}>
        <div className="flex flex-col items-center justify-center h-full p-6">
          <h1 className="text-3xl font-bold text-error mb-4">Access Denied</h1>
          <p className="text-lg text-base-content/70">You do not have permission to view this page.</p>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">Reports</h1>
      <p className="text-base-content/70">Generate and view various reports for your school's operations.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Employee Summary Report */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title flex items-center gap-2">
              <Users className="h-6 w-6 text-secondary" /> Employee Summary
            </h2>
            <p>Overview of all employees, their roles, departments, and status.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-primary">Generate Report</button>
            </div>
          </div>
        </div>

        {/* Leave Balance Report */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title flex items-center gap-2">
              <CalendarDays className="h-6 w-6 text-accent" /> Leave Balance
            </h2>
            <p>Detailed report on employee leave balances and requests.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-primary">Generate Report</button>
            </div>
          </div>
        </div>

        {/* Department Overview Report */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title flex items-center gap-2">
              <Building2 className="h-6 w-6 text-info" /> Department Overview
            </h2>
            <p>Statistics and summaries for each department, including employee counts.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-primary">Generate Report</button>
            </div>
          </div>
        </div>

        {/* Custom Report (Placeholder) */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title flex items-center gap-2">
              <BarChart2 className="h-6 w-6 text-warning" /> Custom Report
            </h2>
            <p>Create a custom report based on specific criteria.</p>
            <div className="card-actions justify-end">
              <button className="btn btn-primary">Create Custom</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports
