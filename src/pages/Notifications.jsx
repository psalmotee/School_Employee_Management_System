"use client"

// import { Calendar } from "../components/ui/calendar"

import { useState, useEffect } from "react"
import { Bell, CheckCircle, XCircle, Info } from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore"
import { db, Timestamp } from "../lib/firebase"

const Notifications = () => {
  const { currentUser, loading: authLoading } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!currentUser) {
      setLoading(false)
      setNotifications([])
      return
    }

    setLoading(true)
    setError(null)

    const q = query(
      collection(db, "notifications"),
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc"),
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedNotifications = snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          }
        })
        setNotifications(fetchedNotifications)
        setLoading(false)
      },
      (err) => {
        console.error("Error fetching notifications:", err)
        setError(err.message)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [currentUser])

  const markAsRead = async (id) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true })
    } catch (err) {
      console.error("Error marking notification as read:", err)
      alert("Failed to mark as read: " + err.message)
    }
  }

  const deleteNotification = async (id) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      try {
        await deleteDoc(doc(db, "notifications", id))
      } catch (err) {
        console.error("Error deleting notification:", err)
        alert("Failed to delete notification: " + err.message)
      }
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

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6">
        <h1 className="text-3xl font-bold text-warning mb-4">Not Authenticated</h1>
        <p className="text-lg text-base-content/70">Please log in to view your notifications.</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-primary">Notifications</h1>
      <p className="text-base-content/70">Stay updated with important alerts and updates.</p>

      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title">Your Notifications</h2>
          {notifications.length === 0 ? (
            <div className="text-center text-base-content/60 p-4">
              <p>No new notifications.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`alert ${notification.read ? "alert-info" : "alert-warning"} shadow-md`}
                >
                  <div className="flex items-center gap-3">
                    {notification.type === "leave_status" && ""
                      // <Calendar className="h-6 w-6" />
                    }
                    {notification.type === "announcement" && <Bell className="h-6 w-6" />}
                    {notification.type === "system" && <Info className="h-6 w-6" />}
                    {!notification.read && <span className="badge badge-sm badge-error">New</span>}
                    <div>
                      <h3 className="font-bold">{notification.message}</h3>
                      <div className="text-xs opacity-70">
                        {notification.createdAt.toLocaleString()}
                        {notification.link && (
                          <a href={notification.link} className="link link-hover ml-2">
                            View Details
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex-none gap-2">
                    {!notification.read && (
                      <button className="btn btn-sm btn-success" onClick={() => markAsRead(notification.id)}>
                        <CheckCircle className="h-4 w-4" /> Mark as Read
                      </button>
                    )}
                    <button className="btn btn-sm btn-error" onClick={() => deleteNotification(notification.id)}>
                      <XCircle className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
