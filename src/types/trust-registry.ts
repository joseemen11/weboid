export type TrustCheckReason =
  | "Issuer is trusted and active"
  | "Issuer not found"
  | "Issuer is not active"
  | "Issuer registration expired"
  | "Invalid issuer address"
  | "Trust Registry unavailable";

export interface TrustedIssuerCheckRequest {
  issuerAddress: string;
}

export interface TrustedIssuerCheckResult {
  address: string;
  did: string;
  hash: string;
  expires: string;
  expiresAt: string | null;
  status: number;
  statusLabel: string;
  exists: boolean;
  isActive: boolean;
  isRevoked: boolean;
  isExpired: boolean;
  isTrusted: boolean;
  trusted?: boolean;
  reason?: TrustCheckReason;
}

export interface TrustRegistryEntityRecord {
  did: string;
  hash: string;
  expires: bigint;
  status: number;
}
