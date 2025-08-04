"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useEmployees } from "../../hooks/useEmployees"
import { useDepartments } from "../../hooks/useDepartments"
import { Save, X } from "lucide-react"

const EmployeeForm = ({ isEditing }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addEmployee, getEmployeeById, updateEmployee } = useEmployees()
  const { departments, loading: departmentsLoading } = useDepartments()

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "", // Added password field
    phone: "",
    address: "",
    dateOfBirth: "",
    hireDate: "",
    jobTitle: "",
    department: "",
    departmentId: "",
    salary: "",
    status: "active",
    role: "employee",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchEmployee = async () => {
      if (isEditing && id) {
        setLoading(true)
        try {
          const employee = await getEmployeeById(id)
          if (employee) {
            setFormData({
              name: employee.name,
              email: employee.email,
              password: "", // Password is not fetched for security
              phone: employee.phone || "",
              address: employee.address || "",
              dateOfBirth: employee.dateOfBirth ? employee.dateOfBirth.toISOString().split("T")[0] : "",
              hireDate: employee.hireDate ? employee.hireDate.toISOString().split("T")[0] : "",
              jobTitle: employee.jobTitle || "",
              department: employee.department || "",
              departmentId: employee.departmentId || "",
              salary: employee.salary || "",
              status: employee.status,
              role: employee.role,
            })
          } else {
            setError("Employee not found.")
          }
        } catch (err) {
          setError(err.message)
        } finally {
          setLoading(false)
        }
      }
    }
    fetchEmployee()
  }, [isEditing, id, getEmployeeById])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleDepartmentChange = (e) => {
    const selectedDepartmentName = e.target.value
    const selectedDepartment = departments.find((dept) => dept.name === selectedDepartmentName)
    setFormData((prev) => ({
      ...prev,
      department: selectedDepartmentName,
      departmentId: selectedDepartment ? selectedDepartment.id : "",
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const employeeData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        dateOfBirth: new Date(formData.dateOfBirth),
        hireDate: new Date(formData.hireDate),
        jobTitle: formData.jobTitle,
        department: formData.department,
        departmentId: formData.departmentId,
        salary: Number.parseFloat(formData.salary),
        status: formData.status,
        role: formData.role,
      }

      if (isEditing && id) {
        await updateEmployee(id, employeeData)
      } else {
        // Only pass password if creating a new employee
        await addEmployee(employeeData, formData.password)
      }
      navigate("/employees")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading || departmentsLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">Error: {error}</div>
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">{isEditing ? "Edit Employee" : "Add New Employee"}</h1>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Full Name</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="input input-bordered w-full"
                  required
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john.doe@example.com"
                  className="input input-bordered w-full"
                  required
                  disabled={isEditing} // Email cannot be changed for existing employees
                />
              </div>
              {!isEditing && ( // Password only for new employees
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Password</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="********"
                    className="input input-bordered w-full"
                    required={!isEditing}
                  />
                </div>
              )}
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Phone</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="123-456-7890"
                  className="input input-bordered w-full"
                />
              </div>
              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text">Address</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 School Rd, City, State, Zip"
                  className="input input-bordered w-full"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Date of Birth</span>
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Hire Date</span>
                </label>
                <input
                  type="date"
                  name="hireDate"
                  value={formData.hireDate}
                  onChange={handleChange}
                  className="input input-bordered w-full"
                  required
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Job Title</span>
                </label>
                <input
                  type="text"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  placeholder="e.g., Senior Teacher"
                  className="input input-bordered w-full"
                  required
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Department</span>
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleDepartmentChange}
                  className="select select-bordered w-full"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Salary</span>
                </label>
                <input
                  type="number"
                  name="salary"
                  value={formData.salary}
                  onChange={handleChange}
                  placeholder="e.g., 50000"
                  className="input input-bordered w-full"
                  required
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
                >
                  <option value="active">Active</option>
                  <option value="on_leave">On Leave</option>
                  <option value="terminated">Terminated</option>
                </select>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Role</span>
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="select select-bordered w-full"
                  required
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button type="button" className="btn btn-ghost" onClick={() => navigate("/employees")}>
                <X className="h-5 w-5" /> Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (
                  <span className="loading loading-spinner"></span>
                ) : (
                  <>
                    <Save className="h-5 w-5" /> {isEditing ? "Update Employee" : "Add Employee"}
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

export default EmployeeForm
