"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import CodeVerification from "./CodeVerification"
import RegisterForm from "./RegisterForm"
import { useInvitationCodes } from "../../hooks/useInvitationCodes"

const RegistrationFlow = () => {
  const [step, setStep] = useState(1) // 1: Code Verification, 2: Registration Form
  const [invitationCode, setInvitationCode] = useState(undefined)
  const [verificationError, setVerificationError] = useState(null)
  const [verificationLoading, setVerificationLoading] = useState(false)
  const { getInvitationCodeByCode } = useInvitationCodes()
  const navigate = useNavigate()

  const handleCodeVerification = async (code) => {
    setVerificationLoading(true)
    setVerificationError(null)
    try {
      const fetchedCode = await getInvitationCodeByCode(code)
      if (fetchedCode && !fetchedCode.usedBy && fetchedCode.expiresAt > new Date()) {
        setInvitationCode(code)
        setStep(2) // Move to registration form
      } else {
        setVerificationError("Invalid, used, or expired invitation code.")
      }
    } catch (err) {
      setVerificationError(err.message || "Failed to verify code.")
    } finally {
      setVerificationLoading(false)
    }
  }

  const handleRegistrationSuccess = () => {
    navigate("/dashboard") // Redirect to dashboard after successful registration
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      {step === 1 && (
        <CodeVerification
          onVerify={handleCodeVerification}
          onBack={() => navigate("/login")} // Go back to login if user doesn't want to register
          loading={verificationLoading}
          error={verificationError}
        />
      )}
      {step === 2 && <RegisterForm onRegisterSuccess={handleRegistrationSuccess} invitationCode={invitationCode} />}
    </div>
  )
}

export default RegistrationFlow
