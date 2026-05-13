export function createVerifierSessionId(): string {
  return crypto.randomUUID();
}
