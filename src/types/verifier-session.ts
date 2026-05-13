export type VerifierSessionStatus =
  | "pending"
  | "received"
  | "verified"
  | "failed"
  | "expired";

export interface VerifierQrPayload {
  type: "VERIFIER_PRESENTATION_REQUEST_POC";
  sessionId: string;
  callbackUrl: string;
  acceptedFormat: "w3c-vc-json";
  mode: "HTTP_JSON_PRESENTATION_POC";
  createdAt: string;
}

export interface VerifierBackendVerificationChecks {
  structureValid: boolean;
  issuerExtracted: boolean;
  issuerAddressValid: boolean;
  credentialNotExpired: boolean;
  proofPresent: boolean;
  proofDomainMatchesClaimsVerifier: boolean;
  credentialExists: boolean;
  isNotRevoked: boolean;
  issuerSignatureValid: boolean;
  claimsVerifierNotExpired: boolean;
  issuerTrusted: boolean;
}

export interface VerifierBackendIssuerInfo {
  did: string;
  address: string;
}

export interface VerifierBackendClaimsVerifierInfo {
  credentialExists: boolean;
  isNotRevoked: boolean;
  issuerSignatureValid: boolean;
  additionalSigners: boolean;
  isNotExpired: boolean;
  proofDomainMatchesClaimsVerifier: boolean;
  checkedAt: string;
  claimsVerifierAddress: string;
  error?: string;
}

export interface VerifierBackendTrustRegistryInfo {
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
}

export interface VerifierBackendVerificationMetadata {
  verifiedAt: string;
  mode: "HTTP_JSON_PRESENTATION_POC";
  oid4vpImplemented: boolean;
}

export interface VerifierBackendVerificationResult {
  valid: boolean;
  message: string;
  checks: VerifierBackendVerificationChecks;
  warnings: string[];
  issuer?: VerifierBackendIssuerInfo;
  claimsVerifier?: VerifierBackendClaimsVerifierInfo;
  trustRegistry?: VerifierBackendTrustRegistryInfo;
  metadata: VerifierBackendVerificationMetadata;
}

export interface VerifierSession {
  id: string;
  status: VerifierSessionStatus;
  qrPayload: VerifierQrPayload;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  presentationReceivedAt?: string;
  verificationResult?: VerifierBackendVerificationResult;
  error?: string;
}

export interface VerifierSessionResponse {
  session: VerifierSession;
}

export interface VerifierPresentationResponse {
  sessionId: string;
  status: VerifierSessionStatus;
  verificationResult?: VerifierBackendVerificationResult;
  error?: string;
}
