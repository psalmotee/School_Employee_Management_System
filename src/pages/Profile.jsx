"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../contexts/AuthContext"
import { useEmployees } from "../hooks/useEmployees"
import { useDepartments } from "../hooks/useDepartments"
import { User, Mail, Phone, MapPin, Briefcase, Calendar, DollarSign, Edit, Save, X, Building2 } from "lucide-react"

const Profile = () => {
  const { currentUser, userProfile, loading: authLoading, fetchUserProfile } = useAuth()
  const { getEmployeeById, updateEmployee } = useEmployees()
  const { getDepartmentById } = useDepartments()

  const [employeeData, setEmployeeData] = useState(null)
  const [departmentName, setDepartmentName] = useState("N/A")
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    phone: "",
    address: "",
    jobTitle: "",
    salary: "",
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadProfileData = async () => {
      if (userProfile && currentUser) {
        setLoading(true)
        setError(null)
        try {
          // Fetch employee data linked to the user's UID
          const employees = await getEmployeeById(userProfile.uid) // Assuming userId in employee matches userProfile.uid
          if (employees) {
            setEmployeeData(employees)
            setFormData({
              phone: employees.phone || "",
              address: employees.address || "",
              jobTitle: employees.jobTitle || "",
              salary: employees.salary || "",
            })
          } else {
            setEmployeeData(null) // No employee record found for this user
          }

          // Fetch department name
          if (userProfile.departmentId) {
            const dept = await getDepartmentById(userProfile.departmentId)
            setDepartmentName(dept ? dept.name : "N/A")
          } else {
            setDepartmentName("N/A")
          }
        } catch (err) {
          console.error("Error loading profile data:", err)
          setError("Failed to load profile data.")
        } finally {
          setLoading(false)
        }
      } else if (!authLoading) {
        setLoading(false) // If no userProfile and auth is not loading, stop loading
      }
    }

    loadProfileData()
  }, [userProfile, currentUser, authLoading, getEmployeeById, getDepartmentById])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setLoading(true)
    setError(null)
    try {
      if (employeeData?.id) {
        await updateEmployee(employeeData.id, {
          phone: formData.phone,
          address: formData.address,
          jobTitle: formData.jobTitle,
          salary: Number.parseFloat(formData.salary),
        })
        // Re-fetch employee data to update local state after successful save
        const updatedEmployee = await getEmployeeById(employeeData.id)
        setEmployeeData(updatedEmployee)
        setIsEditing(false)
      } else {
        setError("No employee record found to update.")
      }
    } catch (err) {
      console.error("Error saving profile:", err)
      setError(err.message || "Failed to save profile changes.")
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">Error: {error}</div>
  }

  if (!userProfile) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <h1 className="text-3xl font-bold text-warning mb-4">Profile Not Found</h1>
        <p className="text-lg text-base-content/70">Your user profile could not be loaded. Please try again later.</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary">My Profile</h1>
        {isEditing ? (
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
              <Save className="h-5 w-5" /> {loading ? "Saving..." : "Save Changes"}
            </button>
            <button className="btn btn-ghost" onClick={() => setIsEditing(false)} disabled={loading}>
              <X className="h-5 w-5" /> Cancel
            </button>
          </div>
        ) : (
          <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
            <Edit className="h-5 w-5" /> Edit Profile
          </button>
        )}
      </div>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-2xl mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <strong>Name:</strong> {userProfile.name}
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              <strong>Email:</strong> {userProfile.email}
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <strong>Role:</strong> {userProfile.role}
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <strong>Department:</strong> {departmentName}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <strong>Member Since:</strong> {userProfile.createdAt.toLocaleDateString()}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <strong>Last Login:</strong> {userProfile.lastLogin.toLocaleString()}
            </div>
          </div>

          <div className="divider"></div>

          <h2 className="card-title text-2xl mb-4">Contact & Employment Details</h2>
          {employeeData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" /> Phone
                  </span>
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                  />
                ) : (
                  <p className="text-lg font-medium">{employeeData.phone || "N/A"}</p>
                )}
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" /> Address
                  </span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                  />
                ) : (
                  <p className="text-lg font-medium">{employeeData.address || "N/A"}</p>
                )}
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" /> Job Title
                  </span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                  />
                ) : (
                  <p className="text-lg font-medium">{employeeData.jobTitle || "N/A"}</p>
                )}
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" /> Salary
                  </span>
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                  />
                ) : (
                  <p className="text-lg font-medium">
                    {employeeData.salary ? `$${employeeData.salary.toLocaleString()}` : "N/A"}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <strong>Hire Date:</strong> {employeeData.hireDate?.toLocaleDateString() || "N/A"}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <strong>Date of Birth:</strong> {employeeData.dateOfBirth?.toLocaleDateString() || "N/A"}
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <strong>Employment Status:</strong>{" "}
                <span
                  className={`badge ${
                    employeeData.status === "active"
                      ? "badge-success"
                      : employeeData.status === "on_leave"
                        ? "badge-warning"
                        : "badge-error"
                  }`}
                >
                  {employeeData.status}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-base-content/60">No detailed employee record found for this user.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
