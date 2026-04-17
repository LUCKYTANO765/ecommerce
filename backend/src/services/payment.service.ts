import QRCode from "qrcode";
import { stripe } from "../config/stripe";
import { prisma } from "../config/prisma";
import { config } from "../config";
import { AppError } from "../middlewares/errorHandler";
import { currencyToCents } from "../utils/helpers";
import { QRPaymentParams, QRPaymentResult } from "../types";

/**
 * Crear PaymentIntent de Stripe para una orden
 */
export async function createStripePaymentIntent(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: true },
  });

  if (!order) {
    throw new AppError("Orden no encontrada", 404);
  }
  if (order.userId !== userId) {
    throw new AppError("No tienes permiso para pagar esta orden", 403);
  }
  if (order.paymentStatus === "PAID") {
    throw new AppError("Esta orden ya fue pagada", 400);
  }

  const intent = await stripe.paymentIntents.create({
    amount: currencyToCents(order.total),
    currency: "usd",
    metadata: {
      orderId: order.id,
      userId: order.userId,
    },
    description: `Orden ${order.id}`,
    receipt_email: order.user.email,
  });

  await prisma.order.update({
    where: { id: orderId },
    data: { paymentId: intent.id, paymentMethod: "stripe" },
  });

  return {
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
    amount: order.total,
  };
}

/**
 * Webhook de Stripe: actualiza la orden tras pago exitoso
 */
export async function handleStripeWebhook(payload: Buffer, signature: string) {
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      config.stripe.webhookSecret
    );
  } catch (err) {
    throw new AppError(`Webhook inválido: ${(err as Error).message}`, 400);
  }

  switch (event.type) {
    case "payment_intent.succeeded": {
      const intent = event.data.object as { id: string; metadata: { orderId?: string } };
      const orderId = intent.metadata?.orderId;
      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { paymentStatus: "PAID", status: "CONFIRMED" },
        });
      }
      break;
    }
    case "payment_intent.payment_failed": {
      const intent = event.data.object as { id: string; metadata: { orderId?: string } };
      const orderId = intent.metadata?.orderId;
      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { paymentStatus: "FAILED" },
        });
      }
      break;
    }
  }

  return { received: true };
}

/**
 * MercadoPago - crear preferencia de pago
 */
export async function createMercadoPagoPreference(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
      items: { include: { product: true } },
    },
  });

  if (!order) {
    throw new AppError("Orden no encontrada", 404);
  }
  if (order.userId !== userId) {
    throw new AppError("No tienes permiso para pagar esta orden", 403);
  }

  if (!config.mercadopago.accessToken) {
    throw new AppError("MercadoPago no configurado", 500);
  }

  // Llamada a la API REST de MercadoPago
  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.mercadopago.accessToken}`,
    },
    body: JSON.stringify({
      items: order.items.map((item) => ({
        id: item.productId,
        title: item.product.name,
        quantity: item.quantity,
        unit_price: item.price,
        currency_id: "ARS",
      })),
      payer: {
        name: order.user.name,
        email: order.user.email,
      },
      external_reference: order.id,
      back_urls: {
        success: `${config.frontendUrl}/orders/${order.id}?status=success`,
        failure: `${config.frontendUrl}/orders/${order.id}?status=failure`,
        pending: `${config.frontendUrl}/orders/${order.id}?status=pending`,
      },
      auto_return: "approved",
      notification_url: `${config.frontendUrl.replace(/\/$/, "")}/api/payments/mercadopago/webhook`,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new AppError(`Error MercadoPago: ${err}`, 500);
  }

  const pref = (await response.json()) as {
    id: string;
    init_point: string;
    sandbox_init_point: string;
  };

  await prisma.order.update({
    where: { id: orderId },
    data: { paymentId: pref.id, paymentMethod: "mercadopago" },
  });

  return {
    preferenceId: pref.id,
    initPoint: config.isProduction ? pref.init_point : pref.sandbox_init_point,
    qrUrl: pref.init_point, // URL que puede usarse para QR
  };
}

/**
 * Genera un código QR a partir de una URL o string
 */
async function generateQRCodeDataUrl(data: string): Promise<string> {
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: "M",
    width: 512,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}

/**
 * Generar un pago QR para una orden o producto.
 * Si la orden existe se genera con la URL de pago de MercadoPago o Stripe.
 * Si es por producto se genera un payment link rápido.
 */
export async function generateQRPayment(
  params: QRPaymentParams,
  userId: string
): Promise<QRPaymentResult> {
  let paymentUrl: string;

  if (params.orderId) {
    // QR apunta a checkout de MercadoPago de la orden
    try {
      const mp = await createMercadoPagoPreference(params.orderId, userId);
      paymentUrl = mp.initPoint;
    } catch {
      // Fallback: generar link de pago con Stripe
      const order = await prisma.order.findUnique({ where: { id: params.orderId } });
      if (!order) throw new AppError("Orden no encontrada", 404);
      if (order.userId !== userId) throw new AppError("Sin permiso", 403);

      if (config.stripe.secretKey) {
        const link = await stripe.paymentLinks.create({
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: { name: `Orden ${order.id}` },
                unit_amount: currencyToCents(order.total),
              },
              quantity: 1,
            },
          ],
          metadata: { orderId: order.id, userId: order.userId },
        });
        paymentUrl = link.url;
      } else {
        paymentUrl = `${config.frontendUrl}/checkout/pay/${order.id}`;
      }
    }
  } else if (params.productId) {
    // QR para compra rápida de un producto
    const product = await prisma.product.findUnique({ where: { id: params.productId } });
    if (!product) {
      throw new AppError("Producto no encontrado", 404);
    }

    if (config.stripe.secretKey) {
      const link = await stripe.paymentLinks.create({
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: product.name,
                images: product.images.slice(0, 1),
              },
              unit_amount: currencyToCents(params.amount),
            },
            quantity: 1,
          },
        ],
        metadata: { productId: product.id, userId },
      });
      paymentUrl = link.url;
    } else {
      paymentUrl = `${config.frontendUrl}/products/${product.slug}`;
    }
  } else {
    throw new AppError("Se requiere orderId o productId", 400);
  }

  const qrCodeDataUrl = await generateQRCodeDataUrl(paymentUrl);

  return {
    qrCodeDataUrl,
    paymentUrl,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  };
}

/**
 * Consultar estado de pago de una orden
 */
export async function checkPaymentStatus(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { userId: true, paymentStatus: true, status: true, paymentId: true },
  });

  if (!order) {
    throw new AppError("Orden no encontrada", 404);
  }
  if (order.userId !== userId) {
    throw new AppError("Sin permiso", 403);
  }

  return {
    paymentStatus: order.paymentStatus,
    orderStatus: order.status,
    paymentId: order.paymentId,
  };
}
