export interface VerifierRuntimeEnv {
  NEXT_PUBLIC_VERIFIER_WEB_BASE_URL: string;
  VERIFIER_BACKEND_URL: string;
}

export class EnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvironmentError";
  }
}

let cachedVerifierRuntimeEnv: VerifierRuntimeEnv | null = null;

function readRequiredEnv(key: string): string {
  const value = process.env[key];

  if (!value || value.trim().length === 0) {
    throw new EnvironmentError(`Missing required environment variable: ${key}`);
  }

  return value.trim();
}

function readRequiredUrlEnv(key: string): string {
  const value = readRequiredEnv(key);

  try {
    const url = new URL(value);

    return url.toString().replace(/\/$/, "");
  } catch {
    throw new EnvironmentError(`${key} must be a valid absolute URL`);
  }
}

export function getVerifierRuntimeEnv(): VerifierRuntimeEnv {
  if (cachedVerifierRuntimeEnv) {
    return cachedVerifierRuntimeEnv;
  }

  cachedVerifierRuntimeEnv = {
    NEXT_PUBLIC_VERIFIER_WEB_BASE_URL: readRequiredUrlEnv(
      "NEXT_PUBLIC_VERIFIER_WEB_BASE_URL",
    ),
    VERIFIER_BACKEND_URL: readRequiredUrlEnv("VERIFIER_BACKEND_URL"),
  };

  return cachedVerifierRuntimeEnv;
}
