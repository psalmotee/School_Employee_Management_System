"use client"

import { useState } from "react"

const CodeVerification = ({ onVerify, onBack, error, loading }) => {
  const [code, setCode] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
    onVerify(code)
  }

  return (
    <div className="card w-full max-w-md bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title text-3xl font-bold text-center mb-6">Verify Invitation Code</h2>
        <p className="text-center text-base-content/70 mb-4">
          Please enter the invitation code provided by your administrator.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Invitation Code</span>
            </label>
            <input
              type="text"
              placeholder="e.g., ADMIN123"
              className="input input-bordered w-full"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}
          <div className="form-control mt-6">
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? <span className="loading loading-spinner"></span> : "Verify Code"}
            </button>
          </div>
          <div className="text-center mt-4">
            <button type="button" onClick={onBack} className="btn btn-link text-primary">
              Back to Registration
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CodeVerification
