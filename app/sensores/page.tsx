"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { ParticleCard } from "@/components/MagicBento"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { LocalStorageManager } from "@/lib/storage"
import { ESP32_CONFIG } from "@/lib/smartfarm-api"
import { IconDroplet, IconSun, IconLeaf, IconThermometer, IconCloud } from "@tabler/icons-react"
import type { SensorData } from "@/lib/smartfarm-api"

export default function SensorsPage() {
  const [sensorData, setSensorData] = useState<SensorData | null>(null)
  const [history, setHistory] = useState<SensorData[]>([])
  const [isOnline, setIsOnline] = useState(false)
  const [useMock, setUseMock] = useState(false)
  const [esp32IP, setEsp32IP] = useState<string | null>(null)

  useEffect(() => {
    const savedHistory = LocalStorageManager.loadSensorHistory()
    setHistory(savedHistory)

    const esp32IP = LocalStorageManager.loadESP32IP() || ESP32_CONFIG.defaultIP
    setEsp32IP(esp32IP)
    const savedMock = LocalStorageManager.loadUseMock()
    setUseMock(savedMock)

    const fetchData = async () => {
      try {
        const url = savedMock ? "/api/mock/sensors" : `/api/sensors?ip=${esp32IP}`
        const response = await fetch(url)
        const result = await response.json()

        if (result.success) {
          setSensorData(result.data)
          setIsOnline(true)
          const newHistory = LocalStorageManager.addToHistory(result.data)
          setHistory(newHistory)
        } else {
          setIsOnline(false)
        }
      } catch (error) {
        setIsOnline(false)
        console.error("Erro ao buscar dados:", error)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 2000)

    return () => clearInterval(interval)
  }, [])

  // Toggle mock from UI
  const handleToggleMock = async () => {
    const newVal = !useMock
    LocalStorageManager.saveUseMock(newVal)
    setUseMock(newVal)

    try {
      const esp32IP = LocalStorageManager.loadESP32IP() || ESP32_CONFIG.defaultIP
      const url = newVal ? "/api/mock/sensors" : `/api/sensors?ip=${esp32IP}`
      const response = await fetch(url)
      const result = await response.json()

      if (result.success) {
        setSensorData(result.data)
        setIsOnline(true)
        const newHistory = LocalStorageManager.addToHistory(result.data)
        setHistory(newHistory)
      } else {
        setIsOnline(false)
      }
    } catch (error) {
      setIsOnline(false)
      console.error("Erro ao buscar dados:", error)
    }
  }

  const tempChartData = history.slice(-30).map((data, index) => ({
    time: data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : String(index),
    valor: data.temperature,
  }))

  const humidityChartData = history.slice(-30).map((data, index) => ({
    time: data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : String(index),
    valor: data.humidity,
  }))

  const soilChartData = history.slice(-30).map((data, index) => ({
    time: data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : String(index),
    valor: data.soil,
  }))

  const lightChartData = history.slice(-20).map((data, index) => ({
    time: data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : String(index),
    valor: data.light,
  }))

  return (
    <div className="min-h-screen p-6 overflow-hidden mt-28">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Monitoramento de Sensores</h1>
          <div className="flex items-center justify-between">
            <p className="text-slate-400">Visualize dados em tempo real e histórico de todos os sensores</p>
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-300">Mock</label>
              <button
                onClick={handleToggleMock}
                className={`px-3 py-1 rounded-md text-sm font-medium ${useMock ? 'bg-[#49e993] text-white' : 'bg-slate-700 text-slate-200'}`}
              >
                {useMock ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Status dos Sensores */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <div className="flex items-center justify-between mb-3">
                <IconThermometer className="text-[#49e993]" size={28} />
                <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#49e993]" : "bg-red-500"} animate-pulse`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {sensorData ? `${sensorData.temperature.toFixed(1)}°C` : "--"}
              </div>
              <p className="text-slate-400 text-sm">Temperatura</p>
              <p className="text-[#49e993] text-xs mt-1">DHT Sensor</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <div className="flex items-center justify-between mb-3">
                <IconDroplet className="text-[#49e993]" size={28} />
                <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#49e993]" : "bg-red-500"} animate-pulse`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {sensorData ? `${sensorData.humidity.toFixed(1)}%` : "--"}
              </div>
              <p className="text-slate-400 text-sm">Umidade do Ar</p>
              <p className="text-[#49e993] text-xs mt-1">DHT Sensor</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <div className="flex items-center justify-between mb-3">
                <IconLeaf className="text-[#49e993]" size={28} />
                <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#49e993]" : "bg-red-500"} animate-pulse`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{sensorData ? `${sensorData.soil}%` : "--"}</div>
              <p className="text-slate-400 text-sm">Umidade do Solo</p>
              <p className="text-[#49e993] text-xs mt-1">Capacitive Sensor</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <div className="flex items-center justify-between mb-3">
                <IconSun className="text-[#49e993]" size={28} />
                <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#49e993]" : "bg-red-500"} animate-pulse`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{sensorData ? `${sensorData.light}%` : "--"}</div>
              <p className="text-slate-400 text-sm">Luminosidade</p>
              <p className="text-[#49e993] text-xs mt-1">LDR Sensor</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <div className="flex items-center justify-between mb-3">
                <IconCloud className="text-[#49e993]" size={28} />
                <div className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#49e993]" : "bg-red-500"} animate-pulse`} />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{sensorData ? `${sensorData.steam}` : "--"}</div>
              <p className="text-slate-400 text-sm">Vapor/Gás</p>
              <p className="text-[#49e993] text-xs mt-1">MQ Sensor</p>
            </Card>
          </ParticleCard>
        </div>

        {/* Gráficos de Histórico */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70 p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Histórico - Temperatura</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tempChartData} margin={{ bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#49e993" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#49e993" angle={-45} textAnchor="end" />
                    <YAxis stroke="#49e993" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#060010",
                        border: "1px solid #49e993",
                        borderRadius: "8px",
                      }}
                    />
                    <Line type="monotone" dataKey="valor" stroke="#49e993" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70 p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Histórico - Umidade do Ar</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={humidityChartData} margin={{ bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#49e993" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#49e993" angle={-45} textAnchor="end" />
                    <YAxis stroke="#49e993" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#060010",
                        border: "1px solid #49e993",
                        borderRadius: "8px",
                      }}
                    />
                    <Line type="monotone" dataKey="valor" stroke="#49e993" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Histórico - Umidade do Solo</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={soilChartData} margin={{ bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#49e993" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#49e993" angle={-45} textAnchor="end" />
                    <YAxis stroke="#49e993" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#060010",
                        border: "1px solid #49e993",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="valor" fill="#49e993" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Histórico - Luminosidade</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={lightChartData} margin={{ bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#49e993" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#49e993" angle={-45} textAnchor="end" />
                    <YAxis stroke="#49e993" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#060010",
                        border: "1px solid #49e993",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="valor" fill="#49e993" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ParticleCard>
        </div>

        {/* Tabela de Leituras */}
        <ParticleCard>
          <Card className="bg-neutral-900 border-[2.5px] border-neutral-800 border-t-neutral-700/70  p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Últimas 10 Leituras</h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#49e993]/50">
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Timestamp</th>
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Temp (°C)</th>
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Umidade (%)</th>
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Solo (%)</th>
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Luz (%)</th>
                    <th className="text-left py-3 px-4 text-[#49e993] font-semibold">Vapor</th>
                  </tr>
                </thead>
                <tbody>
                  {history
                    .slice(-10)
                    .reverse()
                    .map((data, index) => (
                      <tr key={index} className="border-b border-neutral-800  hover:bg-neutral-800">
                        <td className="py-3 px-4 text-white">
                          {data.timestamp ? new Date(data.timestamp).toLocaleString() : "--"}
                        </td>
                        <td className="py-3 px-4 text-slate-300">{data.temperature.toFixed(1)}</td>
                        <td className="py-3 px-4 text-slate-300">{data.humidity.toFixed(1)}</td>
                        <td className="py-3 px-4 text-slate-300">{data.soil}</td>
                        <td className="py-3 px-4 text-slate-300">{data.light}</td>
                        <td className="py-3 px-4 text-slate-300">{data.steam}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </ParticleCard>
      </div>
    </div>
  )
}
