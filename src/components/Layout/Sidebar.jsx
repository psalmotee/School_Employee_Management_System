"use client"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Building2,
  BarChart2,
  User,
  Bell,
  Settings,
  Shield,
  LogOut,
} from "lucide-react"

const Sidebar = () => {
  const { userProfile, logout } = useAuth()
  const location = useLocation()

  const navItems = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/employees", icon: Users, label: "Employees" },
    { path: "/leave-requests", icon: CalendarDays, label: "Leave Requests" },
    { path: "/departments", icon: Building2, label: "Departments" },
    { path: "/reports", icon: BarChart2, label: "Reports" },
    { path: "/profile", icon: User, label: "Profile" },
    { path: "/notifications", icon: Bell, label: "Notifications" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ]

  const handleLogout = async () => {
    await logout()
  }

  return (
    <ul className="menu p-4 w-80 min-h-full bg-base-100 text-base-content shadow-lg">
      {/* Sidebar content here */}
      <div className="text-2xl font-bold text-primary mb-6 text-center">School EMS</div>

      {navItems.map((item) => (
        <li key={item.path}>
          <Link to={item.path} className={location.pathname === item.path ? "active font-semibold" : ""}>
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        </li>
      ))}

      {userProfile?.role === "admin" && (
        <li>
          <Link to="/admin" className={location.pathname === "/admin" ? "active font-semibold" : ""}>
            <Shield className="h-5 w-5" />
            Admin Panel
          </Link>
        </li>
      )}

      <div className="divider"></div>

      <li>
        <button onClick={handleLogout}>
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </li>
    </ul>
  )
}

export default Sidebar
