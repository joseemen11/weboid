# verifier-web

Aplicación web mínima en Next.js para validar si un `issuerAddress` está registrado como confiable en un Trust Registry on-chain. Esta primera fase construye la base del verifier y deja preparado el proyecto para evolucionar más adelante hacia flujos de OID4VP.

## Stack

- Next.js con App Router
- TypeScript estricto
- Tailwind CSS
- ESLint
- viem
- Arquitectura modular orientada a crecimiento

## Instalación

```bash
npm install
```

## Variables de entorno

Crear `/.env.local` a partir de `/.env.example`:

```bash
TRUST_REGISTRY_RPC_URL=https://bcc6xd8m-8545.brs.devtunnels.ms/
TRUSTED_LIST_CONTRACT_ADDRESS=0xb2A104EA700046C4780879C35c4FDF5C376FcEAC
```

Reglas aplicadas:

- `TRUST_REGISTRY_RPC_URL` no usa prefijo `NEXT_PUBLIC_`.
- `TRUSTED_LIST_CONTRACT_ADDRESS` no usa prefijo `NEXT_PUBLIC_`.
- La consulta blockchain se resuelve desde el backend de Next.js.

## Ejecutar en local

```bash
npm run dev
```

Abrir:

- `http://localhost:3000/`
- `http://localhost:3000/verifier`

## Endpoints disponibles

### `GET /api/health`

Responde:

```json
{
  "status": "ok",
  "service": "verifier-web"
}
```

### `POST /api/trust-registry/check`

Request:

```json
{
  "issuerAddress": "0x0000000000000000000000000000000000000000"
}
```

Respuesta exitosa:

```json
{
  "address": "0x0000000000000000000000000000000000000000",
  "did": "did:example:issuer",
  "hash": "hash-value",
  "expires": "1735689600",
  "expiresAt": "2025-01-01T00:00:00.000Z",
  "status": 1,
  "trusted": true,
  "reason": "Issuer is trusted and active"
}
```

## Estructura principal

```text
src/
  app/
    api/
      health/
        route.ts
      trust-registry/
        check/
          route.ts
    verifier/
      page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    ui/
    verifier/
  lib/
    env.ts
    trust-registry/
      abi.ts
      check-trusted-issuer.ts
      client.ts
    verifier/
      extract-issuer.ts
  types/
    trust-registry.ts
    verifier.ts
```

## Limitaciones actuales

- No implementa OID4VP completo todavía.
- No genera QR todavía.
- El flujo actual trabaja sobre `issuerAddress`.
- Si el VC solo trae DID, se necesita una estrategia `DID -> address`.
- El RPC por devtunnels puede ser temporal o inestable.
- Esta versión solo consulta el contrato, no escribe en él.

## Próximos pasos

- Integrar extracción del issuer desde payloads VC reales.
- Definir estrategia de resolución DID -> address cuando aplique.
- Agregar flujo OID4VP incremental sin romper la separación entre UI y lógica.
- Incorporar QR y session management en una fase posterior.
