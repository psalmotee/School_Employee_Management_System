"use client"

import { useState, useEffect, useCallback } from "react"
import {
  collection,
  query,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  orderBy,
  where,
  getDoc,
} from "firebase/firestore"
import { db, Timestamp } from "../lib/firebase"

export const useLeaveRequests = (userRole, employeeId, departmentId) => {
  const [leaveRequests, setLeaveRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    let q = query(collection(db, "leaveRequests"), orderBy("requestedAt", "desc"))

    if (userRole === "employee" && employeeId) {
      q = query(q, where("employeeId", "==", employeeId))
    } else if (userRole === "manager" && departmentId) {
      // For managers, we need to fetch employees in their department first,
      // then filter leave requests by those employee IDs.
      // This is a simplified approach; a more robust solution might involve
      // denormalizing departmentId onto leave requests or using a Cloud Function.
      const employeesRef = collection(db, "employees")
      const employeeQuery = query(employeesRef, where("departmentId", "==", departmentId))

      const unsubscribeEmployees = onSnapshot(employeeQuery, (employeeSnapshot) => {
        const employeeUids = employeeSnapshot.docs.map((d) => d.data().userId)
        if (employeeUids.length > 0) {
          const leaveRequestQuery = query(
            collection(db, "leaveRequests"),
            where("employeeId", "in", employeeUids),
            orderBy("requestedAt", "desc"),
          )
          const unsubscribeLeaveRequests = onSnapshot(
            leaveRequestQuery,
            (snapshot) => {
              const requestsData = snapshot.docs.map((doc) => {
                const data = doc.data()
                return {
                  id: doc.id,
                  employeeId: data.employeeId,
                  employeeName: data.employeeName,
                  leaveType: data.leaveType,
                  startDate: data.startDate instanceof Timestamp ? data.startDate.toDate() : new Date(),
                  endDate: data.endDate instanceof Timestamp ? data.endDate.toDate() : new Date(),
                  days: data.days,
                  reason: data.reason,
                  status: data.status,
                  requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt.toDate() : new Date(),
                  reviewedBy: data.reviewedBy || undefined,
                  reviewedAt: data.reviewedAt instanceof Timestamp ? data.reviewedAt.toDate() : undefined,
                  comments: data.comments || undefined,
                }
              })
              setLeaveRequests(requestsData)
              setLoading(false)
            },
            (err) => {
              console.error("Error fetching manager's leave requests:", err)
              setError(err.message)
              setLoading(false)
            },
          )
          return unsubscribeLeaveRequests
        } else {
          setLeaveRequests([])
          setLoading(false)
        }
      })
      return unsubscribeEmployees
    }

    // Default for admin or if no specific role/id is provided
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const requestsData = snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            employeeId: data.employeeId,
            employeeName: data.employeeName,
            leaveType: data.leaveType,
            startDate: data.startDate instanceof Timestamp ? data.startDate.toDate() : new Date(),
            endDate: data.endDate instanceof Timestamp ? data.endDate.toDate() : new Date(),
            days: data.days,
            reason: data.reason,
            status: data.status,
            requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt.toDate() : new Date(),
            reviewedBy: data.reviewedBy || undefined,
            reviewedAt: data.reviewedAt instanceof Timestamp ? data.reviewedAt.toDate() : undefined,
            comments: data.comments || undefined,
          }
        })
        setLeaveRequests(requestsData)
        setLoading(false)
      },
      (err) => {
        console.error("Error fetching leave requests:", err)
        setError(err.message)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [userRole, employeeId, departmentId])

  const getLeaveRequestById = useCallback(async (id) => {
    try {
      const docRef = doc(db, "leaveRequests", id)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          employeeId: data.employeeId,
          employeeName: data.employeeName,
          leaveType: data.leaveType,
          startDate: data.startDate instanceof Timestamp ? data.startDate.toDate() : new Date(),
          endDate: data.endDate instanceof Timestamp ? data.endDate.toDate() : new Date(),
          days: data.days,
          reason: data.reason,
          status: data.status,
          requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt.toDate() : new Date(),
          reviewedBy: data.reviewedBy || undefined,
          reviewedAt: data.reviewedAt instanceof Timestamp ? data.reviewedAt.toDate() : undefined,
          comments: data.comments || undefined,
        }
      }
      return null
    } catch (err) {
      console.error("Error getting leave request by ID:", err)
      setError(err.message)
      return null
    }
  }, [])

  const addLeaveRequest = useCallback(async (requestData) => {
    try {
      await addDoc(collection(db, "leaveRequests"), {
        ...requestData,
        startDate: Timestamp.fromDate(requestData.startDate),
        endDate: Timestamp.fromDate(requestData.endDate),
        status: "pending", // Default status
        requestedAt: serverTimestamp(),
      })
    } catch (err) {
      console.error("Error adding leave request:", err)
      throw new Error(err.message)
    }
  }, [])

  const updateLeaveRequest = useCallback(async (id, requestData) => {
    try {
      const docRef = doc(db, "leaveRequests", id)
      await updateDoc(docRef, {
        ...requestData,
        startDate: requestData.startDate ? Timestamp.fromDate(requestData.startDate) : undefined,
        endDate: requestData.endDate ? Timestamp.fromDate(requestData.endDate) : undefined,
        reviewedAt: requestData.reviewedAt ? Timestamp.fromDate(requestData.reviewedAt) : undefined,
      })
    } catch (err) {
      console.error("Error updating leave request:", err)
      throw new Error(err.message)
    }
  }, [])

  const deleteLeaveRequest = useCallback(async (id) => {
    try {
      await deleteDoc(doc(db, "leaveRequests", id))
    } catch (err) {
      console.error("Error deleting leave request:", err)
      throw new Error(err.message)
    }
  }, [])

  return {
    leaveRequests,
    loading,
    error,
    getLeaveRequestById,
    addLeaveRequest,
    updateLeaveRequest,
    deleteLeaveRequest,
  }
}
