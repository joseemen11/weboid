import { createPublicClient, defineChain, http } from "viem";

import { getServerEnv } from "@/lib/env";

export class TrustRegistryUnavailableError extends Error {
  constructor(message = "Trust Registry unavailable", options?: ErrorOptions) {
    super(message, options);
    this.name = "TrustRegistryUnavailableError";
  }
}

const trustRegistryChain = defineChain({
  id: 31337,
  name: "Trust Registry Dev Network",
  nativeCurrency: {
    name: "Ether",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [""],
    },
  },
});

export function getTrustRegistryPublicClient() {
  const env = getServerEnv();

  return createPublicClient({
    chain: {
      ...trustRegistryChain,
      rpcUrls: {
        default: {
          http: [env.TRUST_REGISTRY_RPC_URL],
        },
      },
    },
    transport: http(env.TRUST_REGISTRY_RPC_URL, {
      retryCount: 1,
      timeout: 10_000,
    }),
  });
}
