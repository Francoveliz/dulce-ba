import { type NextRequest, NextResponse } from "next/server"
import type { OrderSummary, CustomerInfo } from "@/lib/checkout"
import { MercadoPagoConfig, Preference } from "mercadopago"

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN!,
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderSummary, customerInfo }: { orderSummary: OrderSummary; customerInfo: CustomerInfo } = body

    // Validaciones mínimas
    if (!orderSummary?.items?.length) {
      throw new Error("orderSummary no tiene items")
    }

    const preference = new Preference(client)

    // Datos que se enviarán a Mercado Pago
    const preferenceData = {
      items: orderSummary.items.map((item) => ({
        id: item.id.toString(),
        title: item.name,
        description: item?.description ?? "asd",
        picture_url: item?.image ?? "asd",
        category_id: item?.category ?? "asd",
        quantity: item.quantity,
        unit_price: item.price,
        currency_id: "ARS",
      })),
      payer: {
        name: customerInfo.firstName,
        surname: customerInfo.lastName,
        email: customerInfo.email,
        phone: {
          area_code: "54",
          number: customerInfo.phone,
        },
        address: {
          street_name: customerInfo.address.street,
          street_number: parseInt(customerInfo.address.number),
          zip_code: customerInfo.address.postalCode,
        },
      },
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success`,
        failure: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/failure`,
        pending: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/pending`,
      },
      auto_return: "approved",
      external_reference: `order_${Date.now()}`,
      notification_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/mercadopago`,
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(new Date().getTime() + 86400000).toISOString(),
    }

    console.log("Datos enviados a Mercado Pago: ", preferenceData)

    // Crear la preferencia de pago
    const result = await preference.create(preferenceData)

    console.log("Mercado Pago preference result:", result)

    return NextResponse.json({
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
    })
  } catch (error: any) {
    console.error("Error creando preferencia:", error)

    // Si el error es de la API de Mercado Pago, capturamos más detalles
    if (error.response) {
      console.error("Detalles de error de Mercado Pago:", error.response.body)
    }

    // Devuelvo el error con el mensaje detallado
    return NextResponse.json({
      error: error.message || "Error al crear la preferencia de pago",
      details: error.response ? error.response.body : null, // Incluye los detalles de la respuesta de Mercado Pago si están disponibles
    }, {
      status: 500,
    })
  }
}
