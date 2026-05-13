export class TrustRegistryUnavailableError extends Error {
  constructor(message = "No fue posible consultar el estado del issuer.", options?: ErrorOptions) {
    super(message, options);
    this.name = "TrustRegistryUnavailableError";
  }
}

export function getTrustRegistryPublicClient() {
  throw new TrustRegistryUnavailableError(
    "Direct issuer status checks are disabled in this application.",
  );
}
