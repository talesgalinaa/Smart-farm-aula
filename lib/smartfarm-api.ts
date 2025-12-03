export const ESP32_CONFIG = {
  // IP do ESP32 (mostrado no display LCD após conexão Wi-Fi)
  // Substitua pelo IP real do seu ESP32. Default definido para a SmartFarm do usuário.
  defaultIP: "http://10.91.144.1",
  endpoints: {
    sensors: "/sensors",
    actuator: "/actuator",
  },
  timeout: 1500, // timeout de 1.5 segundos
  pollInterval: 2000, // atualização a cada 2 segundos
};

export interface SensorData {
  temperature: number;
  humidity: number;
  steam: number;
  light: number;
  soil: number;
  water: number;
  timestamp?: number;
}

export interface ActuatorCommand {
  cmd: "LED" | "FAN" | "FEED" | "WATER";
}

export class SmartFarmAPI {
  private static instance: SmartFarmAPI;
  private esp32IP: string;

  private constructor() {
    this.esp32IP = ESP32_CONFIG.defaultIP;
  }

  public static getInstance(): SmartFarmAPI {
    if (!SmartFarmAPI.instance) {
      SmartFarmAPI.instance = new SmartFarmAPI();
    }
    return SmartFarmAPI.instance;
  }

  public setESP32IP(ip: string) {
    this.esp32IP = ip;
  }

  public getESP32IP(): string {
    return this.esp32IP;
  }

  /**
   * Normaliza valor de luz (0-4095) para porcentagem (0-100)
   */
  public normalizeLight(rawValue: number): number {
    return Math.round((rawValue / 4095) * 100);
  }

  /**
   * Adiciona timestamp aos dados do sensor
   */
  public addTimestamp(data: SensorData): SensorData {
    return {
      ...data,
      timestamp: Date.now(),
    };
  }
}
