import nodemailer from "nodemailer";
import { config } from "./index";

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: {
    user: config.smtp.user,
    pass: config.smtp.pass,
  },
});

/**
 * Verifica la conexion con el servidor SMTP al iniciar
 */
export async function verifyEmailConnection(): Promise<void> {
  if (!config.smtp.user || !config.smtp.pass) {
    console.warn("SMTP no configurado - los emails no se enviarán");
    return;
  }
  try {
    await transporter.verify();
    console.log("Conexión SMTP verificada correctamente");
  } catch (error) {
    console.warn("No se pudo verificar la conexión SMTP:", error);
  }
}

export { transporter };
