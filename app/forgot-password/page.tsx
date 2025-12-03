"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useSendPasswordResetEmail } from "react-firebase-hooks/auth"
import { auth } from "../firebaseConfig"
import { IconUser, IconArrowLeft } from "@tabler/icons-react"
import Link from "next/link"
import RippleButton from "@/components/RippleButton"

const ForgotPassword = () => {
  const router = useRouter()
  const [sendPasswordResetEmail, sending, error] = useSendPasswordResetEmail(auth)

  const [email, setEmail] = useState("")
  const [emailSent, setEmailSent] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const success = await sendPasswordResetEmail(email)
    if (success) {
      setEmailSent(true)
    }
  }

  if (emailSent) {
    return (
      <div
        className="flex flex-col justify-center items-center min-h-screen bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/farm.jpg')" }}
      >
        <div className="bg-black/40 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="bg-green-500/20 p-4 rounded-full">
              <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-center text-white">Email Enviado!</h1>
          </div>
          <p className="text-center text-white/90 text-base leading-relaxed mb-6">
            Verifique sua caixa de entrada para redefinir sua senha.
          </p>
          <Link
            href="/log-in"
            className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg py-3 transition-all duration-200 hover:shadow-lg"
          >
            <IconArrowLeft size={20} />
            Voltar para Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-col justify-center items-center min-h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/farm.jpg')" }}
    >
      <div className="bg-black/10 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
        <h1 className="text-4xl font-bold text-center mb-2 text-white">Redefinir Senha</h1>
        <p className="text-center text-white/80 text-sm mb-8">
          Digite seu email para receber um link de redefinição de senha.
        </p>

        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-white">Email</label>
            <div className="relative">
              <IconUser className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" size={20} />
              <input
                className="w-full bg-white/10 border border-white/30 rounded-lg px-3 py-3 pl-11 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#49e993] focus:border-transparent transition-all"
                type="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="Digite seu email"
                required
              />
            </div>
          </div>

          <RippleButton
            type="submit"
            disabled={sending}
            color="#49e993"
            className="bg-neutral-900 text-base sm:text-lg md:text-xl py-2 sm:py-2.5 md:py-3 px-4 sm:px-5 md:px-6 rounded-lg text-[#49e993] font-semibold" onClick={onSubmit}>
            {sending ? "Enviando..." : "Enviar Link de Redefinição"}
          </RippleButton>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 backdrop-blur-sm">
              <p className="text-red-100 text-sm text-center">Erro: {error.message}</p>
            </div>
          )}

          <Link
            href="/log-in"
            className="flex items-center justify-center gap-2 text-white/90 hover:text-white text-sm hover:underline underline-offset-2 transition-all mt-2"
          >
            <IconArrowLeft size={16} />
            Voltar para Login
          </Link>
        </form>
      </div>
    </div>
  )
}

export default ForgotPassword
