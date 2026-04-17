import { transporter } from "../config/email";
import { config } from "../config";
import { EmailOptions } from "../types";

/**
 * Envía un email genérico
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  if (!config.smtp.user || !config.smtp.pass) {
    console.warn(`Email no enviado (SMTP no configurado): ${options.subject} -> ${options.to}`);
    return;
  }

  await transporter.sendMail({
    from: config.smtp.from,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
}

/**
 * Envía email de bienvenida al registrarse
 */
export async function sendWelcomeEmail(name: string, email: string): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">¡Bienvenido/a!</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hola <strong>${name}</strong>,</p>
        <p>Gracias por registrarte en nuestra tienda. Estamos encantados de tenerte como parte de nuestra comunidad.</p>
        <p>Ahora podés explorar nuestro catálogo completo y aprovechar ofertas exclusivas.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${config.frontendUrl}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Explorar Tienda
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">Si no creaste esta cuenta, podés ignorar este email.</p>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "¡Bienvenido/a a nuestra tienda!",
    html,
    text: `Hola ${name}, gracias por registrarte en nuestra tienda.`,
  });
}

/**
 * Envía confirmación de orden
 */
export async function sendOrderConfirmation(
  email: string,
  name: string,
  order: {
    id: string;
    total: number;
    items: Array<{ name: string; quantity: number; price: number }>;
  }
): Promise<void> {
  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toLocaleString("es-AR")}</td>
      </tr>
    `
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Orden Confirmada</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hola <strong>${name}</strong>,</p>
        <p>Tu orden <strong>#${order.id.substring(0, 8).toUpperCase()}</strong> fue confirmada exitosamente.</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f0f0f0;">
              <th style="padding: 10px; text-align: left;">Producto</th>
              <th style="padding: 10px; text-align: center;">Cant.</th>
              <th style="padding: 10px; text-align: right;">Precio</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Total:</td>
              <td style="padding: 10px; text-align: right; font-weight: bold; font-size: 18px;">$${order.total.toLocaleString("es-AR")}</td>
            </tr>
          </tfoot>
        </table>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${config.frontendUrl}/orders/${order.id}" style="background: #11998e; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Ver Orden
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">Te notificaremos cuando tu pedido sea enviado.</p>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: `Orden #${order.id.substring(0, 8).toUpperCase()} confirmada`,
    html,
    text: `Hola ${name}, tu orden #${order.id.substring(0, 8).toUpperCase()} fue confirmada. Total: $${order.total.toLocaleString("es-AR")}`,
  });
}

/**
 * Envía email de reset de contraseña
 */
export async function sendPasswordReset(
  email: string,
  name: string,
  resetToken: string
): Promise<void> {
  const resetUrl = `${config.frontendUrl}/reset-password?token=${resetToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Restablecer Contraseña</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hola <strong>${name}</strong>,</p>
        <p>Recibimos una solicitud para restablecer tu contraseña. Hacé clic en el botón de abajo para continuar:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #f5576c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Restablecer Contraseña
          </a>
        </div>
        <p>Este enlace expira en <strong>1 hora</strong>.</p>
        <p style="color: #888; font-size: 12px;">Si no solicitaste restablecer tu contraseña, podés ignorar este email.</p>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Restablecer contraseña",
    html,
    text: `Hola ${name}, para restablecer tu contraseña visitá: ${resetUrl}`,
  });
}
