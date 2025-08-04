"use client"

import { useState } from "react"
import { useInvitationCodes } from "../../hooks/useInvitationCodes"
import { useAuth } from "../../contexts/AuthContext"
import { PlusCircle, Trash2, CheckCircle, XCircle } from "lucide-react"

const InvitationCodeManager = () => {
  const { invitationCodes, loading, error, addInvitationCode, deleteInvitationCode } = useInvitationCodes()
  const { userProfile } = useAuth()

  const [newCodeRole, setNewCodeRole] = useState("employee")
  const [newCodeExpiresAt, setNewCodeExpiresAt] = useState("")
  const [addCodeLoading, setAddCodeLoading] = useState(false)
  const [addCodeError, setAddCodeError] = useState(null)

  const generateRandomCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase()
  }

  const handleAddCode = async (e) => {
    e.preventDefault()
    setAddCodeLoading(true)
    setAddCodeError(null)

    if (!newCodeExpiresAt) {
      setAddCodeError("Expiration date is required.")
      setAddCodeLoading(false)
      return
    }

    try {
      const code = generateRandomCode()
      const expiresAtDate = new Date(newCodeExpiresAt)
      if (isNaN(expiresAtDate.getTime())) {
        setAddCodeError("Invalid expiration date.")
        setAddCodeLoading(false)
        return
      }

      if (userProfile?.uid) {
        await addInvitationCode(
          {
            code: code,
            role: newCodeRole,
            expiresAt: expiresAtDate,
          },
          userProfile.uid,
        )
        setNewCodeExpiresAt("")
        setNewCodeRole("employee")
      } else {
        setAddCodeError("User not authenticated to create codes.")
      }
    } catch (err) {
      setAddCodeError(err.message || "Failed to add invitation code.")
    } finally {
      setAddCodeLoading(false)
    }
  }

  const handleDeleteCode = async (id) => {
    if (window.confirm(`Are you sure you want to delete invitation code "${id}"?`)) {
      try {
        await deleteInvitationCode(id)
      } catch (err) {
        alert(`Failed to delete code: ${err.message}`)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full p-6">
        <span className="loading loading-spinner loading-lg"></span>
        <p className="ml-2 text-lg">Loading invitation codes...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold mb-4">Invitation Code Manager</h2>

      <div className="card bg-base-100 shadow-lg p-6">
        <h3 className="card-title text-xl mb-4">Generate New Invitation Code</h3>
        <form onSubmit={handleAddCode} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Role</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={newCodeRole}
              onChange={(e) => setNewCodeRole(e.target.value)}
              required
            >
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Expires At</span>
            </label>
            <input
              type="date"
              className="input input-bordered w-full"
              value={newCodeExpiresAt}
              onChange={(e) => setNewCodeExpiresAt(e.target.value)}
              required
            />
          </div>
          {addCodeError && (
            <div className="alert alert-error text-sm">
              <span>{addCodeError}</span>
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={addCodeLoading}>
            {addCodeLoading ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" /> Generate Code
              </>
            )}
          </button>
        </form>
      </div>

      <div className="card bg-base-100 shadow-lg p-6">
        <h3 className="card-title text-xl mb-4">Existing Invitation Codes</h3>
        {invitationCodes.length === 0 ? (
          <div className="text-center text-base-content/60 p-4">
            <p>No invitation codes generated yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Role</th>
                  <th>Expires At</th>
                  <th>Used By</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitationCodes.map((code) => (
                  <tr key={code.id}>
                    <td className="font-mono font-semibold">{code.code}</td>
                    <td>{code.role}</td>
                    <td>{code.expiresAt.toLocaleDateString()}</td>
                    <td>{code.usedBy ? code.usedBy : "N/A"}</td>
                    <td>
                      {code.usedBy ? (
                        <span className="badge badge-success gap-2">
                          <CheckCircle className="h-4 w-4" /> Used
                        </span>
                      ) : code.expiresAt < new Date() ? (
                        <span className="badge badge-error gap-2">
                          <XCircle className="h-4 w-4" /> Expired
                        </span>
                      ) : (
                        <span className="badge badge-info gap-2">Active</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        className="btn btn-ghost btn-sm text-error"
                        onClick={() => handleDeleteCode(code.id)}
                        disabled={addCodeLoading} // Disable delete while adding
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default InvitationCodeManager
