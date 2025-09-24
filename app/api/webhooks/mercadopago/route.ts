// app/api/webhooks/mercadopago/route.ts

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Lo mínimo necesario para testear:
    // Mostrar los datos recibidos en consola
    console.log("Mercado Pago webhook received:", body)

    // En un caso real, aquí procesarías la notificación (actualizar base de datos, etc.)

    // Devolver un "OK" para confirmar que recibiste la notificación correctamente
    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Error processing Mercado Pago webhook:", error)

    // Devolver un error si algo salió mal
    return NextResponse.json({ error: "Error processing webhook" }, { status: 500 })
  }
}
