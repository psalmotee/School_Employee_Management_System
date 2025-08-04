"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useLeaveRequests } from "../../hooks/useLeaveRequests"
import { useEmployees } from "../../hooks/useEmployees"
import { useAuth } from "../../contexts/AuthContext"
import { Save, X } from "lucide-react"

const LeaveRequestForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addLeaveRequest, getLeaveRequestById, updateLeaveRequest } = useLeaveRequests()
  const { employees, loading: employeesLoading } = useEmployees()
  const { userProfile } = useAuth()

  const [formData, setFormData] = useState({
    employeeId: userProfile?.uid || "",
    employeeName: userProfile?.name || "",
    leaveType: "sick",
    startDate: "",
    endDate: "",
    days: 0,
    reason: "",
    status: "pending",
    comments: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const fetchLeaveRequest = async () => {
      if (id) {
        setIsEditing(true)
        setLoading(true)
        try {
          const request = await getLeaveRequestById(id)
          if (request) {
            setFormData({
              employeeId: request.employeeId,
              employeeName: request.employeeName,
              leaveType: request.leaveType,
              startDate: request.startDate ? request.startDate.toISOString().split("T")[0] : "",
              endDate: request.endDate ? request.endDate.toISOString().split("T")[0] : "",
              days: request.days,
              reason: request.reason || "",
              status: request.status,
              comments: request.comments || "",
            })
          } else {
            setError("Leave request not found.")
          }
        } catch (err) {
          setError(err.message)
        } finally {
          setLoading(false)
        }
      }
    }
    fetchLeaveRequest()
  }, [id, getLeaveRequestById])

  useEffect(() => {
    // Auto-calculate days
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate)
      const end = new Date(formData.endDate)
      const diffTime = Math.abs(end.getTime() - start.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1 // +1 to include start day
      setFormData((prev) => ({ ...prev, days: diffDays }))
    } else {
      setFormData((prev) => ({ ...prev, days: 0 }))
    }
  }, [formData.startDate, formData.endDate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const requestData = {
        employeeId: formData.employeeId,
        employeeName: formData.employeeName,
        leaveType: formData.leaveType,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        days: formData.days,
        reason: formData.reason,
        status: formData.status,
        comments: formData.comments,
      }

      if (isEditing && id) {
        await updateLeaveRequest(id, requestData)
      } else {
        await addLeaveRequest(requestData)
      }
      navigate("/leave-requests")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading || employeesLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">Error: {error}</div>
  }

  const isManagerOrAdmin = userProfile?.role === "admin" || userProfile?.role === "manager"
  const isEmployee = userProfile?.role === "employee"

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">{isEditing ? "Edit Leave Request" : "New Leave Request"}</h1>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Employee Name</span>
                </label>
                {isEditing || isManagerOrAdmin ? (
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => {
                      const selectedEmployee = employees.find((emp) => emp.userId === e.target.value)
                      setFormData((prev) => ({
                        ...prev,
                        employeeId: e.target.value,
                        employeeName: selectedEmployee ? selectedEmployee.name : "",
                      }))
                    }}
                    className="select select-bordered w-full"
                    required
                    disabled={!isManagerOrAdmin} // Only managers/admins can change employee for existing requests
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.userId}>
                        {emp.name} ({emp.email})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={formData.employeeName}
                    className="input input-bordered w-full bg-base-200 cursor-not-allowed"
                    disabled
                  />
                )}
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Leave Type</span>
                </label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                  disabled={isEditing && isEmployee && formData.status !== "pending"} // Employee can't change type if not pending
                >
                  <option value="sick">Sick Leave</option>
                  <option value="vacation">Vacation</option>
                  <option value="personal">Personal Leave</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Start Date</span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  required
                  disabled={isEditing && isEmployee && formData.status !== "pending"}
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">End Date</span>
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  required
                  disabled={isEditing && isEmployee && formData.status !== "pending"}
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Number of Days</span>
                </label>
                <input
                  type="number"
                  name="days"
                  value={formData.days}
                  onChange={handleChange}
                  className="input input-bordered w-full bg-base-200 cursor-not-allowed"
                  readOnly
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Status</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                  disabled={!isManagerOrAdmin} // Only managers/admins can change status
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text">Reason</span>
                </label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Reason for leave"
                  className="textarea textarea-bordered w-full"
                  rows={3}
                  required
                  disabled={isEditing && isEmployee && formData.status !== "pending"}
                ></textarea>
              </div>
              {isEditing && isManagerOrAdmin && (
                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text">Manager/Admin Comments</span>
                  </label>
                  <textarea
                    name="comments"
                    value={formData.comments}
                    onChange={handleChange}
                    placeholder="Add comments regarding the request (e.g., approval notes, reasons for rejection)"
                    className="textarea textarea-bordered w-full"
                    rows={3}
                  ></textarea>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button type="button" className="btn btn-ghost" onClick={() => navigate("/leave-requests")}>
                <X className="h-5 w-5" /> Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (
                  <span className="loading loading-spinner"></span>
                ) : (
                  <>
                    <Save className="h-5 w-5" /> {isEditing ? "Update Request" : "Submit Request"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LeaveRequestForm
