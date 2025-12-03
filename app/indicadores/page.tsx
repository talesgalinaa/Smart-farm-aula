"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { ParticleCard } from "@/components/MagicBento"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { LocalStorageManager } from "@/lib/storage"
import { ESP32_CONFIG } from "@/lib/smartfarm-api"
import { IconChartLine, IconDroplet, IconThermometer, IconActivity } from "@tabler/icons-react"
import type { SensorData } from "@/lib/smartfarm-api"

export default function IndicatorsPage() {
  const [history, setHistory] = useState<SensorData[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [selectedSensor, setSelectedSensor] = useState("temperature")
  // period used by the trend chart
  const [selectedTrendPeriod, setSelectedTrendPeriod] = useState("24h")
  // overall period used by the aggregation/bar chart
  const [selectedRange, setSelectedRange] = useState("24h")
  // aggregation window for the "Média por" chart
  const [selectedAggregation, setSelectedAggregation] = useState("1h")

  useEffect(() => {
    const savedHistory = LocalStorageManager.loadSensorHistory()
    setHistory(savedHistory)

    const savedLogs = LocalStorageManager.loadActuatorLogs()
    setLogs(savedLogs)
  }, [])

  // Poll sensors like `app/sensores/page.tsx` so indicadores shows live or mock data
  useEffect(() => {
    const esp32IP = LocalStorageManager.loadESP32IP() || ESP32_CONFIG.defaultIP
    const savedMock = LocalStorageManager.loadUseMock()

    const fetchData = async () => {
      try {
        const url = savedMock ? "/api/mock/sensors" : `/api/sensors?ip=${esp32IP}`
        const response = await fetch(url)
        const result = await response.json()

        if (result.success) {
          const newHistory = LocalStorageManager.addToHistory(result.data)
          setHistory(newHistory)
        }
      } catch (error) {
        console.error("Erro ao buscar dados (indicadores):", error)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 2000)
    return () => clearInterval(interval)
  }, [])

  // Filtrar dados por período
  const getFilteredData = (periodKey: string) => {
    const now = Date.now()
    const periods = {
      "1h": 60 * 60 * 1000,
      "6h": 6 * 60 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
      "7d": 7 * 24 * 60 * 60 * 1000,
      "realtime": 24 * 60 * 60 * 1000, // fallback for realtime (use full day window but handled specially)
    }
    const periodMs = periods[periodKey as keyof typeof periods]
    return history.filter((data) => data.timestamp && now - data.timestamp < periodMs)
  }

  const filteredTrendData = getFilteredData(selectedTrendPeriod)
  const filteredRangeData = getFilteredData(selectedRange)

  // Calcular KPIs
  const calculateKPIs = () => {
    if (filteredTrendData.length === 0) return { avgHumidity: 0, avgTemp: 0, irrigationHours: 0, activations: 0 }

    const avgHumidity = filteredTrendData.reduce((acc: number, curr: SensorData) => acc + curr.humidity, 0) / filteredTrendData.length
    const avgTemp = filteredTrendData.reduce((acc: number, curr: SensorData) => acc + curr.temperature, 0) / filteredTrendData.length

    const waterLogs = logs.filter((log) => log.command === "WATER" && log.success)
    const irrigationHours = (waterLogs.length * 2) / 60 // Assumindo 2 min por acionamento

    return {
      avgHumidity: avgHumidity.toFixed(1),
      avgTemp: avgTemp.toFixed(1),
      irrigationHours: irrigationHours.toFixed(2),
      activations: logs.filter((log) => log.success).length,
    }
  }

  const kpis = calculateKPIs()

  // Helper: pega o último valor disponível para uma métrica (temperature|humidity)
  const getLatestValue = (metric: "temperature" | "humidity") => {
    // prefira o conjunto filtrado para tendência, senão use todo o histórico
    const source = filteredTrendData.length > 0 ? filteredTrendData : history
    if (!source || source.length === 0) return null
    const last = source[source.length - 1]
    if (!last) return null
    return metric === "temperature" ? last.temperature : last.humidity
  }

  const computeComparison = (metric: "temperature" | "humidity") => {
    const current = getLatestValue(metric)
    const avgStr = metric === "temperature" ? kpis.avgTemp : kpis.avgHumidity
    const avg = parseFloat(String(avgStr))
    if (current === null || isNaN(avg) || avg === 0) return null

    const diff = current - avg
    const pct = (diff / avg) * 100
    return {
      current: Number(current.toFixed(1)),
      diff: Number(diff.toFixed(2)),
      pct: Number(pct.toFixed(1)),
      isUp: diff > 0,
    }
  }

  // Dados para gráfico de tendência
  const getTrendData = () => {
    if (filteredTrendData.length === 0) return []

    // If realtime selected, return raw recent samples (no aggregation)
    if (selectedTrendPeriod === "realtime") {
      return filteredTrendData
        .slice(-60)
        .map((item) => ({
          time: item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour12: false }) : "",
          temperatura: item.temperature,
          umidade: item.humidity,
          solo: item.soil,
          luz: item.light,
        }))
    }

    // Janela em minutos por período selecionado (trend)
    const windowMap: Record<string, number> = {
      "1h": 1,
      "6h": 6,
      "24h": 24,
      "7d": 168,
    }

    const windowMinutes = windowMap[selectedTrendPeriod] || 1
    const windowMs = windowMinutes * 60 * 1000

    const timestamps = filteredTrendData.map((d) => d.timestamp || 0).filter(Boolean)
    const minTs = Math.min(...timestamps)
    const maxTs = Math.max(...timestamps)

    const buckets: Array<{ start: number; items: SensorData[] }> = []

    // Build buckets from min to max using the chosen window size
    let cursor = Math.floor(minTs / windowMs) * windowMs
    while (cursor <= maxTs) {
      buckets.push({ start: cursor, items: [] })
      cursor += windowMs
    }

    // Assign readings to buckets
    for (const d of filteredTrendData) {
      if (!d.timestamp) continue
      const idx = Math.floor((d.timestamp - Math.floor(minTs / windowMs) * windowMs) / windowMs)
      if (buckets[idx]) buckets[idx].items.push(d)
    }

    // Calculate averages per bucket and skip empty buckets
    const data = buckets
      .map((b) => {
        if (b.items.length === 0) return null

        const avg = b.items.reduce(
          (acc, cur) => {
            acc.temperatura += cur.temperature
            acc.umidade += cur.humidity
            acc.solo += cur.soil
            acc.luz += cur.light
            return acc
          },
          { temperatura: 0, umidade: 0, solo: 0, luz: 0 }
        )

        const count = b.items.length
        return {
          time: new Date(b.start).toLocaleTimeString([], { hour12: false }),
          temperatura: Number((avg.temperatura / count).toFixed(2)),
          umidade: Number((avg.umidade / count).toFixed(2)),
          solo: Number((avg.solo / count).toFixed(2)),
          luz: Number((avg.luz / count).toFixed(2)),
        }
      })
      .filter(Boolean) as Array<{ time: string; temperatura: number; umidade: number; solo: number; luz: number }>

    return data
  }

  const trendData = getTrendData()

  // Dados para gráfico agregado (Média por janela)
  const getPeriodAverages = () => {
    if (filteredRangeData.length === 0) return []

    // If realtime, return raw samples (limited)
    if (selectedAggregation === "realtime") {
      return filteredRangeData
        .slice(-200)
        .map((d) => ({
          hour: d.timestamp ? new Date(d.timestamp).toLocaleTimeString([], { hour12: false }) : "",
          valor: Number(((selectedSensor === "temperature" ? d.temperature : d.humidity)).toFixed(1)),
        }))
    }

    const aggMap: Record<string, number> = {
      "10m": 10,
      "30m": 30,
      "1h": 60,
      "6h": 360,
      "24h": 1440,
      "7d": 10080,
    }

    const windowMinutes = aggMap[selectedAggregation] || 60
    const windowMs = windowMinutes * 60 * 1000

    const timestamps = filteredRangeData.map((d) => d.timestamp || 0).filter(Boolean)
    const minTs = Math.min(...timestamps)
    const maxTs = Math.max(...timestamps)

    const buckets: Array<{ start: number; items: SensorData[] }> = []
    let cursor = Math.floor(minTs / windowMs) * windowMs
    while (cursor <= maxTs) {
      buckets.push({ start: cursor, items: [] })
      cursor += windowMs
    }

    for (const d of filteredRangeData) {
      if (!d.timestamp) continue
      const idx = Math.floor((d.timestamp - Math.floor(minTs / windowMs) * windowMs) / windowMs)
      if (buckets[idx]) buckets[idx].items.push(d)
    }

    const result = buckets
      .map((b) => {
        if (b.items.length === 0) return null
        const sum = b.items.reduce((acc, cur) => acc + (selectedSensor === "temperature" ? cur.temperature : cur.humidity), 0)
        const avg = sum / b.items.length
        return {
          hour: new Date(b.start).toLocaleString(),
          valor: Number(avg.toFixed(1)),
        }
      })
      .filter(Boolean) as Array<{ hour: string; valor: number }>

    return result
  }

  const hourlyData = getPeriodAverages()

  const aggregationLabelMap: Record<string, string> = {
    "10m": "10 minutos",
    "30m": "30 minutos",
    "1h": "1 hora",
    "6h": "6 horas",
    "24h": "24 horas",
    "7d": "7 dias",
    "realtime": "Tempo Real",
  }

  const aggregationLabel = aggregationLabelMap[selectedAggregation] || selectedAggregation

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Indicadores e Análises</h1>
          <p className="text-slate-400">KPIs, gráficos de tendência e análises de dados</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <ParticleCard>
            <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <IconDroplet className="text-[#49e993]" size={28} />
                  <h3 className="text-lg font-semibold text-white">Média de Umidade</h3>
                </div>
                {/* small current + diff */}
                {(() => {
                  const cmp = computeComparison("humidity")
                  if (!cmp) return <div />
                  return (
                    <div className="text-right">
                      <div className="text-sm text-slate-300">Atual: {cmp.current}%</div>
                      <div className={`${cmp.isUp ? "text-[#49e993]" : "text-red-500"} text-xs font-medium`}>
                        {cmp.isUp ? "▲" : "▼"} {Math.abs(cmp.pct)}%
                      </div>
                    </div>
                  )
                })()}
              </div>
              <div className="text-4xl font-bold text-white mb-1">{kpis.avgHumidity}%</div>
              <p className="text-slate-400 text-sm">Período selecionado</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <IconThermometer className="text-[#49e993]" size={28} />
                  <h3 className="text-lg font-semibold text-white">Média de Temperatura</h3>
                </div>
                {(() => {
                  const cmp = computeComparison("temperature")
                  if (!cmp) return <div />
                  return (
                    <div className="text-right">
                      <div className="text-sm text-slate-300">Atual: {cmp.current}°C</div>
                      <div className={`${cmp.isUp ? "text-[#49e993]" : "text-red-500"} text-xs font-medium`}>
                        {cmp.isUp ? "▲" : "▼"} {Math.abs(cmp.pct)}%
                      </div>
                    </div>
                  )
                })()}
              </div>
              <div className="text-4xl font-bold text-white mb-1">{kpis.avgTemp}°C</div>
              <p className="text-slate-400 text-sm">Período selecionado</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
              <div className="flex items-center gap-3 mb-3">
                <IconActivity className="text-[#49e993]" size={28} />
                <h3 className="text-lg font-semibold text-white">Horas de Irrigação</h3>
              </div>
              <div className="text-4xl font-bold text-white mb-1">{kpis.irrigationHours}h</div>
              <p className="text-slate-400 text-sm">Total estimado</p>
            </Card>
          </ParticleCard>

          <ParticleCard>
            <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
              <div className="flex items-center gap-3 mb-3">
                <IconChartLine className="text-[#49e993]" size={28} />
                <h3 className="text-lg font-semibold text-white">Ativações</h3>
              </div>
              <div className="text-4xl font-bold text-white mb-1">{kpis.activations}</div>
              <p className="text-slate-400 text-sm">Comandos enviados</p>
            </Card>
          </ParticleCard>
        </div>

        {/* Gráfico de Tendência */}
        <ParticleCard enableMagnetism={false} enableTilt={false}>
          <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Gráfico de Tendência</h3>
              <div className="flex items-center gap-3">

                <div className="min-w-36">
                  <label className="text-slate-400 text-xs mb-1 block">Período</label>
                  <Select value={selectedTrendPeriod} onValueChange={setSelectedTrendPeriod}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2">
                      <SelectItem className="text-white" value="realtime">Tempo Real</SelectItem>
                      <SelectItem className="text-white" value="1h">Última Hora</SelectItem>
                      <SelectItem className="text-white" value="6h">Últimas 6 Horas</SelectItem>
                      <SelectItem className="text-white" value="24h">Últimas 24 Horas</SelectItem>
                      <SelectItem className="text-white" value="7d">Últimos 7 Dias</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ bottom: 30 }}>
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
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ top: -8 }} />
                  <Line type="monotone" dataKey="temperatura" stroke="#054e2f" strokeWidth={2} name="Temperatura" />
                  <Line type="monotone" dataKey="umidade" stroke="#13784a" strokeWidth={2} name="Umidade" />
                  <Line type="monotone" dataKey="solo" stroke="#20b36a" strokeWidth={2} name="Solo" />
                  <Line type="monotone" dataKey="luz" stroke="#8de6b1" strokeWidth={2} name="Luz" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </ParticleCard>

        {/* Gráfico de Média por Hora */}
        <ParticleCard enableMagnetism={false} enableTilt={false}>
          <Card className="bg-neutral-900 border-neutral-800 border-t-neutral-700/70 border-[2.5px] p-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Média por: {aggregationLabel} - {selectedSensor}</h3>
              <div className="flex gap-3">
                <div className="min-w-40">
                  <label className="text-slate-400 text-xs mb-1 block">Sensor</label>
                  <Select value={selectedSensor} onValueChange={setSelectedSensor}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2">
                      <SelectItem className="text-white" value="temperature">Temperatura</SelectItem>
                      <SelectItem className="text-white" value="humidity">Umidade</SelectItem>
                      <SelectItem className="text-white" value="soil">Umidade do Solo</SelectItem>
                      <SelectItem className="text-white" value="light">Luminosidade</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="min-w-36">
                  <label className="text-slate-400 text-xs mb-1 block">Média por</label>
                  <Select value={selectedAggregation} onValueChange={setSelectedAggregation}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700 border-t-neutral-600/90 border-2">
                      <SelectItem className="text-white" value="10m">10 minutos</SelectItem>
                      <SelectItem className="text-white" value="30m">30 minutos</SelectItem>
                      <SelectItem className="text-white" value="1h">1 hora</SelectItem>
                      <SelectItem className="text-white" value="6h">6 horas</SelectItem>
                      <SelectItem className="text-white" value="24h">24 horas</SelectItem>
                      <SelectItem className="text-white" value="7d">7 dias</SelectItem>
                      <SelectItem className="text-white" value="realtime">Tempo Real</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData} margin={{ bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#49e993" opacity={0.1} />
                  <XAxis dataKey="hour" stroke="#49e993" />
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
    </div>
  )
}
