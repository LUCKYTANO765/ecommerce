import Stripe from "stripe";
import { config } from "./index";

const stripe = new Stripe(config.stripe.secretKey, {
  apiVersion: "2025-02-24.acacia" as Stripe.LatestApiVersion,
  typescript: true,
});

export { stripe };
