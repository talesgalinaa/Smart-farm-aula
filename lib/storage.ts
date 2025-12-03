import type { SensorData } from "./smartfarm-api";

const STORAGE_KEYS = {
  SENSOR_HISTORY: "smartfarm_sensor_history",
  ESP32_IP: "smartfarm_esp32_ip",
  ACTUATOR_LOGS: "smartfarm_actuator_logs",
  USE_MOCK: "smartfarm_use_mock",
};

const MAX_HISTORY_SIZE = 60; // Máximo de 60 leituras no histórico

export interface ActuatorLog {
  command: string;
  label?: string;
  action?: string;
  timestamp: number;
  success: boolean;
  error?: string;
  userEmail?: string;
}

export class LocalStorageManager {
  /**
   * Salva histórico de sensores no localStorage
   */
  static saveSensorHistory(history: SensorData[]): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(
        STORAGE_KEYS.SENSOR_HISTORY,
        JSON.stringify(history)
      );
    } catch (error) {
      console.error("Erro ao salvar histórico:", error);
    }
  }

  /**
   * Carrega histórico de sensores do localStorage
   */
  static loadSensorHistory(): SensorData[] {
    if (typeof window === "undefined") return [];

    try {
      const data = localStorage.getItem(STORAGE_KEYS.SENSOR_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      return [];
    }
  }

  /**
   * Adiciona nova leitura ao histórico
   * Remove a leitura mais antiga se ultrapassar o limite
   */
  static addToHistory(data: SensorData): SensorData[] {
    const history = this.loadSensorHistory();

    // Remove primeiro elemento se ultrapassar 60 leituras
    if (history.length >= MAX_HISTORY_SIZE) {
      history.shift();
    }

    // Adiciona nova leitura com timestamp
    history.push({
      ...data,
      timestamp: data.timestamp || Date.now(),
    });

    this.saveSensorHistory(history);
    return history;
  }

  /**
   * Limpa todo o histórico
   */
  static clearHistory(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEYS.SENSOR_HISTORY);
  }

  /**
   * Salva IP do ESP32
   */
  static saveESP32IP(ip: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.ESP32_IP, ip);
  }

  /**
   * Carrega IP do ESP32
   */
  static loadESP32IP(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEYS.ESP32_IP);
  }

  /**
   * Registra log de comando de atuador
   */
  static logActuatorCommand(log: ActuatorLog): void {
    if (typeof window === "undefined") return;

    try {
      const logs = this.loadActuatorLogs();
      logs.push(log);

      // Mantém apenas os últimos 100 logs
      if (logs.length > 100) {
        logs.splice(0, logs.length - 100);
      }

      localStorage.setItem(STORAGE_KEYS.ACTUATOR_LOGS, JSON.stringify(logs));
    } catch (error) {
      console.error("Erro ao salvar log:", error);
    }
  }

  /**
   * Carrega logs de comandos de atuadores
   */
  static loadActuatorLogs(): ActuatorLog[] {
    if (typeof window === "undefined") return [];

    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTUATOR_LOGS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Erro ao carregar logs:", error);
      return [];
    }
  }

  /**
   * Limpa logs de atuadores
   */
  static clearActuatorLogs(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEYS.ACTUATOR_LOGS);
  }

  /**
   * Salva flag para usar dados mock nas rotas (UI testing)
   */
  static saveUseMock(value: boolean): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEYS.USE_MOCK, value ? "true" : "false");
    } catch (error) {
      console.error("Erro ao salvar flag mock:", error);
    }
  }

  /**
   * Carrega flag para usar dados mock (default: false)
   */
  static loadUseMock(): boolean {
    if (typeof window === "undefined") return false;
    try {
      const v = localStorage.getItem(STORAGE_KEYS.USE_MOCK);
      return v === "true";
    } catch (error) {
      console.error("Erro ao carregar flag mock:", error);
      return false;
    }
  }
}
