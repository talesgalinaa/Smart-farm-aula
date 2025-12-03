"use client"

import { useState, useEffect } from "react"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/app/firebaseConfig"
import { Card } from "@/components/ui/card"
import { ParticleCard } from "@/components/MagicBento"
import { Button } from "@/components/ui/button"
import { LocalStorageManager } from "@/lib/storage"
import { ESP32_CONFIG } from "@/lib/smartfarm-api"
import { IconBulb, IconWind, IconDroplet, IconActivity } from "@tabler/icons-react"
import type { ActuatorLog } from "@/lib/storage"
import RippleButton from "@/components/RippleButton"

export default function ActuatorsPage() {
  const [logs, setLogs] = useState<ActuatorLog[]>([])
  const [loading, setLoading] = useState<string | null>(null)
  const [esp32IP, setEsp32IP] = useState<string | null>(null)
  const [useMock, setUseMock] = useState(false)
  const [user, loadingUser] = useAuthState(auth)
  const [actuatorStates, setActuatorStates] = useState({
    LED: false,
    FAN: false,
    WATER: false,
    FEED: false,
  })

  useEffect(() => {
    const savedIP = LocalStorageManager.loadESP32IP() || ESP32_CONFIG.defaultIP
    setEsp32IP(savedIP)

    const savedMock = LocalStorageManager.loadUseMock()
    setUseMock(savedMock)

    const savedLogs = LocalStorageManager.loadActuatorLogs()
    setLogs(savedLogs)
  }, [])

  const sendCommand = async (cmd: string) => {
    if (!esp32IP && !useMock) return

    setLoading(cmd)
    try {
      const endpoint = useMock ? "/api/mock/actuators" : "/api/actuator"
      const ipToSend = useMock ? undefined : (esp32IP || ESP32_CONFIG.defaultIP)
      const body = useMock ? { cmd } : { cmd, ip: ipToSend }
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const result = await response.json()

      // Determine human-friendly label and attempted action (Ligar/Desligar)
      const labelMap: Record<string, string> = {
        LED: "Iluminação LED",
        FAN: "Ventilador",
        WATER: "Bomba de Irrigação",
        FEED: "Alimentação",
      }

      const currentState = actuatorStates[cmd as keyof typeof actuatorStates]
      const attemptedAction = currentState ? "Desligar" : "Ligar"

      LocalStorageManager.logActuatorCommand({
        command: cmd,
        label: labelMap[cmd] || cmd,
        action: attemptedAction,
        timestamp: Date.now(),
        success: result.success,
        error: result.error,
        userEmail: user?.email ?? undefined,
      })

      if (result.success) {
        setActuatorStates((prev) => ({
          ...prev,
          [cmd]: !prev[cmd as keyof typeof prev],
        }))
      }

      setLogs(LocalStorageManager.loadActuatorLogs())
    } catch (error) {
      console.error("Erro ao enviar comando:", error)
    } finally {
      setLoading(null)
    }
  }

  const clearLogs = () => {
    LocalStorageManager.clearActuatorLogs()
    setLogs([])
  }

  const actuators = [
    {
      id: "LED",
      name: "Iluminação LED",
      icon: IconBulb,
      description: "Controle de iluminação PWM",
      color: "bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20",
      iconColor: "text-yellow-500",
    },
    {
      id: "FAN",
      name: "Ventilador",
      icon: IconWind,
      description: "Sistema de ventilação e resfriamento",
      color: "bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20",
      iconColor: "text-blue-500",
    },
    {
      id: "WATER",
      name: "Bomba de Irrigação",
      icon: IconDroplet,
      description: "Sistema de irrigação automática",
      color: "bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/20",
      iconColor: "text-cyan-500",
    },
    {
      id: "FEED",
      name: "Alimentação",
      icon: IconActivity,
      description: "Sistema de alimentação automática",
      color: "bg-green-500/10 border-green-500/30 hover:bg-green-500/20",
      iconColor: "text-green-500",
    },
  ]

  return (
    <div className="min-h-screen p-6 mt-28 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Controle de Atuadores</h1>
          <div className="flex items-center justify-between">
            <p className="text-slate-400">Envie comandos e monitore o estado dos atuadores</p>
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-300">Mock</label>
              <button
                onClick={() => {
                  const newVal = !useMock
                  LocalStorageManager.saveUseMock(newVal)
                  setUseMock(newVal)
                }}
                className={`px-3 py-1 rounded-md text-sm font-medium ${useMock ? 'bg-[#49e993] text-white' : 'bg-slate-700 text-slate-200'}`}
              >
                {useMock ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        {!esp32IP && !useMock && (
          <ParticleCard>
            <Card className="bg-neutral-900 border-red-500/30 p-6 mb-6">
              <p className="text-red-500">⚠️ ESP32 não conectado. Configure a conexão na página inicial.</p>
            </Card>
          </ParticleCard>
        )}

        {/* Cards de Atuadores */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {actuators.map((actuator) => {
            const Icon = actuator.icon
            const isActive = actuatorStates[actuator.id as keyof typeof actuatorStates]

            return (
              <ParticleCard key={actuator.id}>
                <Card
                  className={`bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6 transition-all`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <Icon className={actuator.iconColor.replace(/text-[^\s]+/, 'text-[#49e993]')} size={32} />
                    <div className={`w-3 h-3 rounded-full ${isActive ? "bg-[#49e993] animate-pulse" : "bg-red-500"}`} />
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">{actuator.name}</h3>
                  <p className="text-slate-400 text-sm mb-4">{actuator.description}</p>

                  <div className="space-y-2">
                    <RippleButton
                      onClick={() => sendCommand(actuator.id)}
                      disabled={(!esp32IP && !useMock) || loading === actuator.id}
                      className={`w-full text-[#49e993] py-2 font-semibold`}
                    >
                      {loading === actuator.id ? "Enviando..." : isActive ? "Desligar" : "Ligar"}
                    </RippleButton>

                    <div className="text-center">
                      <span className="text-sm text-slate-400">
                        Estado:{" "}
                        <span className={isActive ? "text-[#49e993]" : "text-red-500"}>
                          {isActive ? "LIGADO" : "DESLIGADO"}
                        </span>
                      </span>
                    </div>
                  </div>
                </Card>
              </ParticleCard>
            )
          })}
        </div>

        {/* Histórico de Comandos */}
        <ParticleCard enableTilt={false} enableMagnetism={false}>
          <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white mb-6">Histórico de Comandos</h3>
              <Button
                onClick={clearLogs}
                disabled={logs.length === 0}
                className="text-sm px-3 py-1 bg-red-600/20 text-red-400 hover:bg-red-600/30"
              >
                Limpar logs
              </Button>
            </div>

            <div className="space-y-3">
              {logs.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Nenhum comando registrado ainda</p>
              ) : (
                logs
                  .slice()
                  .reverse()
                  .map((log, index) => {
                    // Determine dot color: prefer action (Ligar/Desligar), otherwise fall back to success
                    const dotClass = log.action === "Desligar"
                      ? "bg-red-500"
                      : log.action === "Ligar"
                        ? "bg-[#49e993]"
                        : log.success
                          ? "bg-[#49e993]"
                          : "bg-red-500"

                    return (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-4 rounded-lg border ${log.success ? "bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-[2.5px]" : "bg-red-500/5 border-red-500/30"
                          }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${dotClass}`} />

                          <div>
                            <p className="text-white font-semibold">{log.label ?? log.command} {log.action ? `— ${log.action}` : ""}</p>
                            {log.userEmail && (
                              <p className="text-slate-400 text-sm mt-1">Usuário: {log.userEmail}</p>
                            )}
                            {log.error && <p className="text-red-400 text-sm mt-1">{log.error}</p>}
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-slate-400 text-sm">{new Date(log.timestamp).toLocaleDateString()}</p>
                          <p className="text-slate-500 text-xs">{new Date(log.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
          </Card>
        </ParticleCard>
      </div>
    </div>
  )
}
