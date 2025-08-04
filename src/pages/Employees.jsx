"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useEmployees } from "../hooks/useEmployees"
import { useAuth } from "../contexts/AuthContext"
import { Plus, Edit, Trash2, Eye } from "lucide-react"
import EmployeeForm from "../components/Employees/EmployeeForm" // Import EmployeeForm

const Employees = () => {
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const { employees, loading, error, deleteEmployee } = useEmployees(userProfile?.role, userProfile?.departmentId)

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)

  const handleAddEmployeeClick = () => {
    setEditingEmployee(null)
    setIsFormModalOpen(true)
  }

  const handleEditEmployeeClick = (employee) => {
    setEditingEmployee(employee)
    setIsFormModalOpen(true)
  }

  const handleDeleteEmployee = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteEmployee(id)
        alert("Employee deleted successfully!")
      } catch (err) {
        alert(`Failed to delete employee: ${err.message}`)
      }
    }
  }

  const handleFormClose = () => {
    setIsFormModalOpen(false)
    setEditingEmployee(null)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (error) {
    return <div className="text-error text-center p-4">Error: {error}</div>
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary">Employees</h1>
        {(userProfile?.role === "admin" || userProfile?.role === "manager") && (
          <button className="btn btn-primary" onClick={handleAddEmployeeClick}>
            <Plus className="h-5 w-5" /> Add Employee
          </button>
        )}
      </div>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title">All Employees</h2>
          {employees.length === 0 ? (
            <div className="text-center text-base-content/60 p-4">
              <p>No employees found.</p>
              {(userProfile?.role === "admin" || userProfile?.role === "manager") && (
                <button className="btn btn-link mt-2" onClick={handleAddEmployeeClick}>
                  Add your first employee
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Role</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.name}</td>
                      <td>{employee.email}</td>
                      <td>{employee.jobTitle}</td>
                      <td>{employee.department}</td>
                      <td>
                        <span
                          className={`badge ${
                            employee.status === "active"
                              ? "badge-success"
                              : employee.status === "on_leave"
                                ? "badge-warning"
                                : "badge-error"
                          }`}
                        >
                          {employee.status}
                        </span>
                      </td>
                      <td>{employee.role}</td>
                      <td className="flex gap-2 justify-end">
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/employees/${employee.id}`)}>
                          <Eye className="h-4 w-4" />
                        </button>
                        {(userProfile?.role === "admin" || userProfile?.role === "manager") && (
                          <>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleEditEmployeeClick(employee)}>
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              className="btn btn-ghost btn-sm text-error"
                              onClick={() => handleDeleteEmployee(employee.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {isFormModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-3xl">
            <button className="btn btn-sm btn-circle absolute right-2 top-2" onClick={handleFormClose}>
              ✕
            </button>
            <EmployeeForm isEditing={!!editingEmployee} />
          </div>
        </div>
      )}
    </div>
  )
}

export default Employees
