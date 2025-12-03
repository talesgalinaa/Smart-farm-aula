import { NextResponse } from "next/server";
import { ESP32_CONFIG } from "@/lib/smartfarm-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // Obtém o IP do ESP32 da query string ou usa o padrão
    const { searchParams } = new URL(request.url);
    const esp32IP = searchParams.get("ip") || ESP32_CONFIG.defaultIP;

    // Configuração de timeout para requisição ao ESP32
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, ESP32_CONFIG.timeout);

    // Faz requisição HTTP GET para /sensors no ESP32
    const response = await fetch(
      `${esp32IP}${ESP32_CONFIG.endpoints.sensors}`,
      {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`ESP32 respondeu com status: ${response.status}`);
    }

    const fetched = await response.json();

    // O ESP32 (ou a rota mock) pode retornar { success: true, data: { ... } }
    // ou apenas um objeto de dados. Normalizamos para sempre retornar
    // um objeto de sensores em `data` para o frontend.
    const payload =
      fetched && typeof fetched === "object" && "data" in fetched
        ? (fetched as any).data
        : fetched;

    return NextResponse.json({
      success: true,
      data: {
        ...payload,
        timestamp: Date.now(),
      },
    });
  } catch (error: unknown) {
    console.error("❌ Erro ao buscar dados dos sensores:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Erro ao conectar com ESP32",
        timestamp: Date.now(),
      },
      { status: 500 }
    );
  }
}
