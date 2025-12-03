import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Simula recebimento de comando e retorna sucesso
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cmd } = body;

    if (!cmd) {
      return NextResponse.json(
        { success: false, error: "Comando não especificado" },
        { status: 400 }
      );
    }

    // Simula um pequeno delay
    await new Promise((res) => setTimeout(res, 200));

    console.log(`(mock) comando recebido: ${cmd}`);

    return NextResponse.json({
      success: true,
      command: cmd,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error("Erro no mock actuator route:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno mock" },
      { status: 500 }
    );
  }
}
