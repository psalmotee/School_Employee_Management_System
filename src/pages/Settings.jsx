"use client"

import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { User, Lock, Bell, Palette, Mail } from "lucide-react"

const Settings = () => {
  const { userProfile, currentUser, resetPassword, loading: authLoading } = useAuth()
  const [passwordResetEmail, setPasswordResetEmail] = useState("")
  const [passwordResetMessage, setPasswordResetMessage] = useState(null)
  const [passwordResetError, setPasswordResetError] = useState(null)
  const [isPasswordResetLoading, setIsPasswordResetLoading] = useState(false)

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    setIsPasswordResetLoading(true)
    setPasswordResetMessage(null)
    setPasswordResetError(null)

    if (!passwordResetEmail) {
      setPasswordResetError("Please enter your email address.")
      setIsPasswordResetLoading(false)
      return
    }

    try {
      await resetPassword(passwordResetEmail)
      setPasswordResetMessage("Password reset email sent! Check your inbox.")
      setPasswordResetEmail("")
    } catch (err) {
      setPasswordResetError(err.message || "Failed to send password reset email.")
    } finally {
      setIsPasswordResetLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <h1 className="text-3xl font-bold text-warning mb-4">Not Authenticated</h1>
        <p className="text-lg text-base-content/70">Please log in to view your settings.</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">Settings</h1>
      <p className="text-base-content/70">Manage your account preferences and application settings.</p>

      {/* Account Settings */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title flex items-center gap-2">
            <User className="h-6 w-6 text-secondary" /> Account Settings
          </h2>
          <p className="text-base-content/70">Manage your basic account information.</p>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Email</span>
            </label>
            <input
              type="email"
              value={userProfile?.email || currentUser?.email || ""}
              className="input input-bordered w-full bg-base-200 cursor-not-allowed"
              disabled
            />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Display Name</span>
            </label>
            <input
              type="text"
              value={userProfile?.name || "N/A"}
              className="input input-bordered w-full bg-base-200 cursor-not-allowed"
              disabled
            />
            <p className="text-sm opacity-70 mt-1">To change your name, please update your employee profile.</p>
          </div>
        </div>
      </div>

      {/* Password Reset */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title flex items-center gap-2">
            <Lock className="h-6 w-6 text-accent" /> Change Password
          </h2>
          <p className="text-base-content/70">Send a password reset link to your email.</p>
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Your Email</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="input input-bordered w-full"
                value={passwordResetEmail}
                onChange={(e) => setPasswordResetEmail(e.target.value)}
                required
              />
            </div>
            {passwordResetMessage && (
              <div className="alert alert-success text-sm">
                <span>{passwordResetMessage}</span>
              </div>
            )}
            {passwordResetError && (
              <div className="alert alert-error text-sm">
                <span>{passwordResetError}</span>
              </div>
            )}
            <div className="form-control mt-4">
              <button type="submit" className="btn btn-primary" disabled={isPasswordResetLoading}>
                {isPasswordResetLoading ? (
                  <span className="loading loading-spinner"></span>
                ) : (
                  <>
                    <Mail className="h-5 w-5" /> Send Reset Email
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Notification Settings (Placeholder) */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title flex items-center gap-2">
            <Bell className="h-6 w-6 text-info" /> Notification Preferences
          </h2>
          <p className="text-base-content/70">Customize how you receive notifications.</p>
          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Email Notifications</span>
              <input type="checkbox" className="toggle toggle-primary" defaultChecked />
            </label>
          </div>
          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">In-App Alerts</span>
              <input type="checkbox" className="toggle toggle-primary" defaultChecked />
            </label>
          </div>
        </div>
      </div>

      {/* Theme Settings (Placeholder) */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title flex items-center gap-2">
            <Palette className="h-6 w-6 text-warning" /> Theme Settings
          </h2>
          <p className="text-base-content/70">Choose your preferred application theme.</p>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Select Theme</span>
            </label>
            <select className="select select-bordered w-full">
              <option>Default</option>
              <option>Dark</option>
              <option>Light</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
