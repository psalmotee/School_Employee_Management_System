"use client"

import { createContext, useContext, useState, useEffect, useCallback } from "react"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth"
import { doc, getDoc, setDoc, updateDoc, Timestamp } from "firebase/firestore"
import { auth, db } from "../lib/firebase"

const AuthContext = createContext(undefined)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  const fetchUserProfile = useCallback(async (user) => {
    try {
      const docRef = doc(db, "userProfiles", user.uid)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        const data = docSnap.data()
        setUserProfile({
          uid: user.uid,
          email: user.email || "",
          name: data.name,
          role: data.role,
          departmentId: data.departmentId || null,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
          lastLogin: data.lastLogin instanceof Timestamp ? data.lastLogin.toDate() : new Date(),
        })
      } else {
        setUserProfile(null)
      }
    } catch (err) {
      console.error("Error fetching user profile:", err)
      setAuthError("Failed to fetch user profile.")
      setUserProfile(null)
    }
  }, [])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        await fetchUserProfile(user)
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [fetchUserProfile])

  const login = async ({ email, password }) => {
    setAuthError(null)
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      // Update lastLogin timestamp
      const userRef = doc(db, "userProfiles", userCredential.user.uid)
      await updateDoc(userRef, {
        lastLogin: Timestamp.now(),
      })
      await fetchUserProfile(userCredential.user) // Re-fetch profile to get updated lastLogin
    } catch (err) {
      console.error("Login error:", err)
      setAuthError(err.message)
      throw err
    }
  }

  const register = async ({ email, password, name, invitationCode }) => {
    setAuthError(null)
    try {
      // 1. Validate invitation code (if provided)
      if (invitationCode) {
        const codeRef = doc(db, "invitationCodes", invitationCode)
        const codeSnap = await getDoc(codeRef)

        if (!codeSnap.exists() || codeSnap.data()?.usedBy || codeSnap.data()?.expiresAt.toDate() < new Date()) {
          throw new Error("Invalid or expired invitation code.")
        }
      }

      // 2. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      // 3. Create user profile in Firestore
      const newUserProfile = {
        uid: user.uid,
        email: user.email || "",
        name: name,
        role: invitationCode ? (await getDoc(doc(db, "invitationCodes", invitationCode))).data()?.role : "employee", // Default to employee if no code
        departmentId: null, // Can be assigned later
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        lastLogin: Timestamp.now(),
      }
      await setDoc(doc(db, "userProfiles", user.uid), newUserProfile)

      // 4. Mark invitation code as used
      if (invitationCode) {
        const codeRef = doc(db, "invitationCodes", invitationCode)
        await updateDoc(codeRef, {
          usedBy: user.uid,
          usedAt: Timestamp.now(),
        })
      }

      await fetchUserProfile(user)
    } catch (err) {
      console.error("Registration error:", err)
      setAuthError(err.message)
      throw err
    }
  }

  const logout = async () => {
    setAuthError(null)
    try {
      await signOut(auth)
      setCurrentUser(null)
      setUserProfile(null)
    } catch (err) {
      console.error("Logout error:", err)
      setAuthError(err.message)
      throw err
    }
  }

  const resetPassword = async (email) => {
    setAuthError(null)
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (err) {
      console.error("Password reset error:", err)
      setAuthError(err.message)
      throw err
    }
  }

  const value = {
    currentUser,
    userProfile,
    loading,
    authError,
    login,
    register,
    logout,
    resetPassword,
    fetchUserProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
