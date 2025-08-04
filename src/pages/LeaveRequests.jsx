"use client"
import { useNavigate } from "react-router-dom"
import { useLeaveRequests } from "../hooks/useLeaveRequests"
import { useAuth } from "../contexts/AuthContext"
import { Plus, Edit, Trash2, Eye } from "lucide-react"

const LeaveRequests = () => {
  const navigate = useNavigate()
  const { userProfile } = useAuth()
  const { leaveRequests, loading, error, deleteLeaveRequest } = useLeaveRequests(
    userProfile?.role,
    userProfile?.uid,
    userProfile?.departmentId,
  )

  const handleAddRequestClick = () => {
    navigate("/leave-requests/new")
  }

  const handleEditRequestClick = (id) => {
    navigate(`/leave-requests/edit/${id}`)
  }

  const handleDeleteRequest = async (id) => {
    if (window.confirm("Are you sure you want to delete this leave request?")) {
      try {
        await deleteLeaveRequest(id)
        alert("Leave request deleted successfully!")
      } catch (err) {
        alert(`Failed to delete leave request: ${err.message}`)
      }
    }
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

  const isManagerOrAdmin = userProfile?.role === "admin" || userProfile?.role === "manager"

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary">Leave Requests</h1>
        <button className="btn btn-primary" onClick={handleAddRequestClick}>
          <Plus className="h-5 w-5" /> Request Leave
        </button>
      </div>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title">All Leave Requests</h2>
          {leaveRequests.length === 0 ? (
            <div className="text-center text-base-content/60 p-4">
              <p>No leave requests found.</p>
              <button className="btn btn-link mt-2" onClick={handleAddRequestClick}>
                Submit your first leave request
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Days</th>
                    <th>Status</th>
                    <th>Requested At</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveRequests.map((request) => (
                    <tr key={request.id}>
                      <td>{request.employeeName}</td>
                      <td>{request.leaveType}</td>
                      <td>{request.startDate.toLocaleDateString()}</td>
                      <td>{request.endDate.toLocaleDateString()}</td>
                      <td>{request.days}</td>
                      <td>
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
                      </td>
                      <td>{request.requestedAt.toLocaleDateString()}</td>
                      <td className="flex gap-2 justify-end">
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEditRequestClick(request.id)}>
                          <Eye className="h-4 w-4" />
                        </button>
                        {(isManagerOrAdmin ||
                          (userProfile?.uid === request.employeeId && request.status === "pending")) && (
                          <>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleEditRequestClick(request.id)}>
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              className="btn btn-ghost btn-sm text-error"
                              onClick={() => handleDeleteRequest(request.id)}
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
    </div>
  )
}

export default LeaveRequests
