import { createApp } from "./app";
import { config } from "./config";
import { prisma } from "./config/prisma";

async function start() {
  try {
    await prisma.$connect();
    console.log("✅ Conectado a la base de datos");

    const app = createApp();

    const server = app.listen(config.port, () => {
      console.log(`🚀 Servidor escuchando en http://localhost:${config.port}`);
      console.log(`📦 Entorno: ${config.nodeEnv}`);
    });

    // Apagado limpio
    const shutdown = async (signal: string) => {
      console.log(`\n📴 Recibida señal ${signal}. Cerrando servidor...`);
      server.close(() => console.log("Servidor HTTP cerrado"));
      await prisma.$disconnect();
      console.log("Prisma desconectado");
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (err) {
    console.error("❌ Error arrancando el servidor:", err);
    process.exit(1);
  }
}

start();
