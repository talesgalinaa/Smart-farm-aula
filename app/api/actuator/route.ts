import { NextResponse } from "next/server";
import { ESP32_CONFIG } from "@/lib/smartfarm-api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cmd, ip } = body;

    if (!cmd) {
      return NextResponse.json(
        { success: false, error: "Comando não especificado" },
        { status: 400 }
      );
    }

    // Valida comandos permitidos
    const validCommands = ["LED", "FAN", "FEED", "WATER"];
    if (!validCommands.includes(cmd)) {
      return NextResponse.json(
        { success: false, error: "Comando inválido" },
        { status: 400 }
      );
    }

    const esp32IP = ip || ESP32_CONFIG.defaultIP;

    // Timeout mais curto para comandos (800ms)
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, 800);

    // Envia comando para ESP32 via query string
    const response = await fetch(
      `${esp32IP}${ESP32_CONFIG.endpoints.actuator}?cmd=${cmd}`,
      {
        signal: controller.signal,
        method: "GET", // ESP32 espera GET com query string
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`ESP32 respondeu com status: ${response.status}`);
    }

    console.log(`✅ Comando enviado: ${cmd}`);

    return NextResponse.json({
      success: true,
      command: cmd,
      timestamp: Date.now(),
    });
  } catch (error: unknown) {
    console.error("❌ Erro ao enviar comando:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Erro ao enviar comando",
        timestamp: Date.now(),
      },
      { status: 500 }
    );
  }
}
