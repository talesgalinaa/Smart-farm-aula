"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useCreateUserWithEmailAndPassword } from "react-firebase-hooks/auth"
import { auth } from "../firebaseConfig"
import { IconLock, IconUser, IconEye, IconEyeOff } from "@tabler/icons-react"
import RippleButton from "@/components/RippleButton"

const SignUp = () => {
  const router = useRouter()
  const [createUser, user, loading, hookError] = useCreateUserWithEmailAndPassword(auth)
  const [showPassword, setShowPassword] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }

  const onSubmit = async () => {
    setErrorMessage("")

    if (!email || !password) {
      setErrorMessage("Por favor, preencha todos os campos.")
      return
    }

    if (!validateEmail(email)) {
      setErrorMessage("Digite um e-mail válido.")
      return
    }

    if (password.length < 6) {
      setErrorMessage("A senha deve ter pelo menos 6 caracteres.")
      return
    }

    const result = await createUser(email, password)

    if (result) {
      router.push("/")
    } else {
      if (hookError && hookError.message && hookError.message.includes("email-already-in-use")) {
        setErrorMessage("Este e-mail já está cadastrado.")
      } else {
        setErrorMessage("Erro ao criar conta. Verifique suas informações.")
      }
    }
  }

  return (
    <div
      className="flex flex-col justify-center items-center min-h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/farm.jpg')" }}
    >
      <div className="bg-black/40 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
        <h1 className="text-4xl font-bold text-center mb-2 text-white">Cadastre-se</h1>
        <p className="text-center text-white/80 text-sm mb-8">Crie sua conta para começar</p>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-white">Email</label>
            <div className="relative">
              <IconUser className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" size={20} />
              <input
                className="w-full bg-white/10 border border-white/30 rounded-lg px-3 py-3 pl-11 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#49e993] focus:border-transparent transition-all"
                type="text"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="Digite seu email"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-white">Senha</label>
            <div className="relative">
              <IconLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" size={20} />
              <input
                className="w-full bg-white/10 border border-white/30 rounded-lg px-3 py-3 pl-11 pr-11 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#49e993]  focus:border-transparent transition-all"
                type={showPassword ? "text" : "password"}
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                placeholder="Digite sua senha"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
              >
                {showPassword ? <IconEyeOff size={20} /> : <IconEye size={20} />}
              </button>
            </div>
          </div>

          <RippleButton
            color="#49e993"
            className="bg-neutral-900 text-base sm:text-lg md:text-xl py-2 sm:py-2.5 md:py-3 px-4 sm:px-5 md:px-6 rounded-lg text-[#49e993] font-semibold" disabled={loading} onClick={onSubmit}>
            {loading ? "Criando conta..." : "Criar Conta"}
          </RippleButton>

          {errorMessage && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 backdrop-blur-sm">
              <p className="text-red-100 text-sm text-center">{errorMessage}</p>
            </div>
          )}

          <p className="text-center text-white/90 text-sm mt-2">
            Já tem conta?{" "}
            <Link href="/log-in" className="text-white font-semibold hover:underline underline-offset-2 transition-all">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignUp
