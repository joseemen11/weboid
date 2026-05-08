import { getAddress, isAddress, type Address } from "viem";

export interface ServerEnv {
  TRUST_REGISTRY_RPC_URL: string;
  TRUSTED_LIST_CONTRACT_ADDRESS: Address;
}

export class EnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvironmentError";
  }
}

let cachedEnv: ServerEnv | null = null;

function readRequiredEnv(key: keyof ServerEnv): string {
  const value = process.env[key];

  if (!value || value.trim().length === 0) {
    throw new EnvironmentError(`Missing required environment variable: ${key}`);
  }

  return value.trim();
}

export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const rpcUrl = readRequiredEnv("TRUST_REGISTRY_RPC_URL");
  const contractAddress = readRequiredEnv("TRUSTED_LIST_CONTRACT_ADDRESS");

  if (!isAddress(contractAddress)) {
    throw new EnvironmentError(
      "TRUSTED_LIST_CONTRACT_ADDRESS must be a valid 0x address",
    );
  }

  cachedEnv = {
    TRUST_REGISTRY_RPC_URL: rpcUrl,
    TRUSTED_LIST_CONTRACT_ADDRESS: getAddress(contractAddress),
  };

  return cachedEnv;
}
