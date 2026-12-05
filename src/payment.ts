import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import {
  paymentMiddlewareFromHTTPServer,
  x402HTTPResourceServer,
  x402ResourceServer,
} from "@x402/hono";
import type { MiddlewareHandler } from "hono";

const POLYGON = "eip155:137" as const;

// JPYC on Polygon (same proxy address on every chain), 18 decimals.
const JPYC = "0xE7C3D8C9a439feDe00D2600032D5dB0Be71C3c29";
const PRICE = {
  asset: JPYC,
  amount: "10000000000000000000", // 10 JPYC; yen402 rejects settlements under 10.
  extra: { assetTransferMethod: "eip3009", name: "JPY Coin", version: "1" },
};
const PAY_TO = "0x25Ec0a94955Ee70C7ffBF1E2929538C91a0E410a";
// Public JPYC facilitator: no API key, sponsors gas. https://github.com/kakedashi3/x402-jpyc
const FACILITATOR_URL = "https://yen402.com";

const paid = (description: string) => ({
  accepts: { scheme: "exact", network: POLYGON, price: PRICE, payTo: PAY_TO },
  description,
  mimeType: "application/json",
});

const routes = {
  "GET /": paid("API root"),
  "GET /coaches": paid("List of coaches"),
  "GET /coaches/*": paid("A coach, their playbooks, or their icon"),
  "GET /playbooks/*": paid("A playbook with compiled plays"),
};

/**
 * Syncs with the facilitator inside the current request: Workers forbid fetch
 * in global scope and reject promises carried over from a finished request,
 * so the middleware's own background sync is turned off.
 */
const createPayment = async () => {
  const server = new x402HTTPResourceServer(
    new x402ResourceServer(
      new HTTPFacilitatorClient({ url: FACILITATOR_URL }),
    ).register(POLYGON, new ExactEvmScheme()),
    routes,
  );
  await server.initialize();
  return paymentMiddlewareFromHTTPServer(server, undefined, undefined, false);
};

let middleware: MiddlewareHandler | undefined;

/** Charges 10 JPYC per request on every endpoint, including /. */
export const payment: MiddlewareHandler = async (c, next) =>
  (middleware ??= await createPayment())(c, next);
