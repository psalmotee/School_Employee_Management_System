"use client"

import { useEffect, useState } from "react"
import { db } from "../lib/firebase"
import { doc, getDoc } from "firebase/firestore"

const FirebaseStatus = () => {
  const [status, setStatus] = useState("checking")
  const [message, setMessage] = useState("Checking Firebase connection...")

  useEffect(() => {
    const checkConnection = async () => {
      try {
        // Attempt to read a known document (e.g., a health check document)
        // Ensure you have a document at 'healthCheck/connectionTest' with read permissions for all users
        const docRef = doc(db, "healthCheck", "connectionTest")
        await getDoc(docRef)
        setStatus("connected")
        setMessage("Firebase connected successfully!")
      } catch (err) {
        console.error("Firebase connection error:", err)
        setStatus("error")
        setMessage(`Firebase connection failed: ${err.message}. Please check your configuration and network.`)
      }
    }

    checkConnection()

    // Optional: Set up a periodic check or listen for network changes
    const interval = setInterval(checkConnection, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [])

  if (status === "connected") {
    return null // Don't show anything if connected
  }

  const alertClass = {
    checking: "alert-info",
    connected: "alert-success",
    disconnected: "alert-warning",
    error: "alert-error",
  }[status]

  return (
    <div className={`alert ${alertClass} shadow-lg fixed top-4 right-4 z-50 w-auto max-w-md`}>
      <div>
        {status === "checking" && <span className="loading loading-spinner"></span>}
        {status === "error" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-current flex-shrink-0 h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        )}
        {status === "disconnected" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-current flex-shrink-0 h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        )}
        <span>{message}</span>
      </div>
    </div>
  )
}

export default FirebaseStatus
