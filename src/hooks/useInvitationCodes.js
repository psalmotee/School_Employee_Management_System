"use client"

import { useState, useEffect, useCallback } from "react"
import {
  collection,
  query,
  onSnapshot,
  doc,
  getDoc,
  deleteDoc,
  orderBy,
  setDoc, // Import setDoc
} from "firebase/firestore"
import { db } from "../lib/firebase"

export const useInvitationCodes = () => {
  const [invitationCodes, setInvitationCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const q = query(collection(db, "invitationCodes"), orderBy("createdAt", "desc"))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const codesData = snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            code: data.code,
            role: data.role,
            expiresAt: data.expiresAt instanceof Date ? data.expiresAt : new Date(),
            usedBy: data.usedBy || null,
            usedAt: data.usedAt instanceof Date ? data.usedAt : null,
            createdBy: data.createdBy,
            createdAt: data.createdAt instanceof Date ? data.createdAt : new Date(),
          }
        })
        setInvitationCodes(codesData)
        setLoading(false)
      },
      (err) => {
        console.error("Error fetching invitation codes:", err)
        setError(err.message)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  const getInvitationCodeByCode = useCallback(async (code) => {
    try {
      const docRef = doc(db, "invitationCodes", code)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          code: data.code,
          role: data.role,
          expiresAt: data.expiresAt instanceof Date ? data.expiresAt : new Date(),
          usedBy: data.usedBy || null,
          usedAt: data.usedAt instanceof Date ? data.usedAt : null,
          createdBy: data.createdBy,
          createdAt: data.createdAt instanceof Date ? data.createdAt : new Date(),
        }
      }
      return null
    } catch (err) {
      console.error("Error getting invitation code by code:", err)
      setError(err.message)
      return null
    }
  }, [])

  const addInvitationCode = useCallback(async (codeData, createdBy) => {
    try {
      const docRef = doc(collection(db, "invitationCodes"), codeData.code) // Use code as document ID
      await setDoc(docRef, {
        ...codeData,
        expiresAt: codeData.expiresAt,
        usedBy: null,
        usedAt: null,
        createdBy: createdBy,
        createdAt: new Date(),
      })
    } catch (err) {
      console.error("Error adding invitation code:", err)
      throw new Error(err.message)
    }
  }, [])

  const deleteInvitationCode = useCallback(async (id) => {
    try {
      await deleteDoc(doc(db, "invitationCodes", id))
    } catch (err) {
      console.error("Error deleting invitation code:", err)
      throw new Error(err.message)
    }
  }, [])

  return {
    invitationCodes,
    loading,
    error,
    getInvitationCodeByCode,
    addInvitationCode,
    deleteInvitationCode,
  }
}
