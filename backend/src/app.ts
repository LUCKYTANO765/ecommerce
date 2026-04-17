import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import { config } from "./config";
import routes from "./routes";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { globalLimiter } from "./middlewares/rateLimiter";

export function createApp(): Application {
  const app = express();

  // Seguridad y middlewares base
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: config.frontendUrl.split(",").map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(cookieParser());

  // Webhook de Stripe necesita raw body; otros endpoints JSON
  app.use((req, res, next) => {
    if (req.originalUrl === "/api/payments/stripe/webhook") {
      next();
    } else {
      express.json({ limit: "10mb" })(req, res, next);
    }
  });
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Logging
  if (!config.isProduction) {
    app.use(morgan("dev"));
  } else {
    app.use(morgan("combined"));
  }

  // Rate limiter global (excepto webhooks)
  app.use("/api", (req, res, next) => {
    if (req.path.includes("/webhook")) {
      next();
    } else {
      globalLimiter(req, res, next);
    }
  });

  // Rutas
  app.use("/api", routes);

  // 404 y error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
