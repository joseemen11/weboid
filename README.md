# verifier-web

Aplicación web para solicitar la presentación de una credencial desde una
wallet, procesarla y mostrar el resultado de verificación.

La wallet envía la credencial al verificador. El verificador procesa la
presentación, consulta los servicios de validación configurados y muestra el
resultado final en pantalla.

## Qué hace la web

- Crea sesiones de verificación efímeras.
- Genera un QR para iniciar la presentación desde la wallet.
- Recibe la credencial presentada por la wallet.
- Delega la verificación en el servicio configurado.
- Guarda el resultado temporalmente en memoria.
- Hace polling desde `/verifier` hasta mostrar el resultado final.
- Mantiene una herramienta secundaria de diagnóstico para consultar el estado de confianza del issuer.

## Qué hace el backend NestJS

El servicio local en `http://localhost:3001` resuelve la validación completa de la VC. Allí viven:

- `ClaimsVerifier`
- `TrustedList / Trust Registry`
- `POST /verifier/verify-vc`

La web no repite esa lógica. Solo orquesta la sesión y presenta el resultado.

## Stack

- Next.js App Router
- TypeScript estricto
- Tailwind CSS
- ESLint
- `qrcode`

## Variables de entorno

Crear `/.env.local` a partir de `/.env.example`:

```env
NEXT_PUBLIC_VERIFIER_WEB_BASE_URL=http://localhost:3000
VERIFIER_BACKEND_URL=http://localhost:3001
```

Notas:

- `NEXT_PUBLIC_VERIFIER_WEB_BASE_URL` se usa para construir el `callbackUrl` del QR.
- `VERIFIER_BACKEND_URL` apunta al backend NestJS verifier.
- `http://localhost:3000` sirve para pruebas con curl desde la misma computadora.
- Para probar con una wallet móvil real, usa una IP LAN o un túnel accesible desde el teléfono.
- En el celular, `localhost` apunta al propio teléfono, no a tu computadora.

Ejemplos:

```env
NEXT_PUBLIC_VERIFIER_WEB_BASE_URL=http://192.168.1.X:3000
NEXT_PUBLIC_VERIFIER_WEB_BASE_URL=https://xxxxx.ngrok-free.app
```

## Ejecutar en local

1. Levantar el backend NestJS en `http://localhost:3001`.
2. Instalar dependencias:

```bash
npm install
```

3. Ejecutar la web:

```bash
npm run dev
```

4. Abrir:

- `http://localhost:3000/`
- `http://localhost:3000/verifier`

## Endpoints disponibles

### `GET /api/health`

```json
{
  "status": "ok",
  "service": "verifier-web"
}
```

### `POST /api/verifier/sessions`

Crea una sesión de presentación.

### `GET /api/verifier/sessions/:sessionId`

Devuelve el estado actual de la sesión.

### `POST /api/verifier/sessions/:sessionId/presentation`

Recibe la presentación desde la wallet y delega la validación al backend NestJS.

### `POST /api/trust-registry/check`

Herramienta secundaria de diagnóstico para consultar el Trust Registry por `issuerAddress`.

## Flujo actual

```text
Usuario abre Verifier Web
  -> Web crea sesión de verificación
  -> Web muestra QR
  -> Wallet escanea QR
  -> Wallet presenta la credencial seleccionada
  -> Web recibe la presentación
  -> Web solicita la validación al servicio verifier
  -> Web guarda el resultado en memoria
  -> Web consulta estado de sesión por polling
  -> Web muestra el resultado y los criterios evaluados
```

## Probar manualmente sin wallet

### 1. Crear sesión

```bash
curl -X POST http://localhost:3000/api/verifier/sessions
```

La respuesta incluye la información temporal necesaria para la presentación.

### 2. Copiar el enlace temporal de entrega

Tomar el `callbackUrl` del `qrPayload`.

### 3. Enviar la VC al callback

```bash
curl -X POST "{callbackUrl}" \
  -H "Content-Type: application/json" \
  -d '{
    "vc": {
      "@context": "https://www.w3.org/2018/credentials/v1",
      "id": "73bde252-cb3e-44ab-94f9-eba6a8a2f28d",
      "type": "VerifiableCredential",
      "issuer": "did:lac:local:0x18878a41df67c46b5f9a732d78497f28797aacb5",
      "issuanceDate": "2026-05-07T21:24:05.544Z",
      "expirationDate": "2027-05-07T21:24:05.544Z",
      "credentialSubject": {
        "id": "did:lac:local:0xaeb24bb3a6c1024fbf384b005c32d739fb5c2bc8",
        "data": "anything"
      },
      "proof": [
        {
          "id": "did:lac:local:0x18878a41df67c46b5f9a732d78497f28797aacb5",
          "type": "EcdsaSecp256k1Signature2019",
          "proofPurpose": "assertionMethod",
          "verificationMethod": "did:lac:local:0x18878a41df67c46b5f9a732d78497f28797aacb5#vm-0",
          "domain": "0xFc3d037706f6342782b3361214Da75E51835443B",
          "proofValue": "0x24f67b93eb1e2c88bacdd88761abb086ac24bffcfa8bac446a9035f46d18f2bf3c4de8e2d9430bff52e7ebc5d33efeaaa355ba5e07b337deaa633701cee6157a1c"
        }
      ]
    }
  }'
```

También se acepta el formato raw de VC en el body, sin envolver en `vc`.

### 4. Volver a la web

Abrir `http://localhost:3000/verifier` y verificar que el resultado aparezca por polling.

## Integración posterior con wallet

La wallet móvil deberá:

1. Escanear el QR.
2. Parsear `sessionId` y `callbackUrl`.
3. Seleccionar una VC almacenada localmente.
4. Hacer `POST` al `callbackUrl` con la VC.
5. Mostrar la respuesta de validación.
6. Opcionalmente regresar a la pantalla principal de wallet.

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
        sessions/
          route.ts
          [sessionId]/
            route.ts
            presentation/
              route.ts
    verifier/
      page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    ui/
    verifier/
      trust-registry-checker.tsx
      verifier-qr-card.tsx
      verifier-session-panel.tsx
      verification-result-card.tsx
  lib/
    env.ts
    trust-registry/
      abi.ts
      check-trusted-issuer.ts
      client.ts
    verifier/
      extract-issuer.ts
      qr-payload.ts
      session-id.ts
      session-store.ts
      verifier-backend-client.ts
  types/
    trust-registry.ts
    verifier-session.ts
    verifier.ts
```

## Limitaciones actuales

- No implementa OID4VP formal todavía.
- No implementa Presentation Definition real.
- No hay autenticación entre wallet y verifier.
- No hay nonce firmado todavía.
- No hay holder binding formal todavía.
- La sesión vive en memoria y se pierde al reiniciar el servidor.
- No hay base de datos.
- El modo actual es `HTTP_JSON_PRESENTATION_POC`.
- El diagnóstico directo al Trust Registry es auxiliar; la validación principal se delega al backend NestJS.

## Próximos pasos

- Sustituir el store en memoria por Redis o base de datos.
- Incorporar deep link tipo `verifier-poc://present?...` para la wallet.
- Formalizar el flujo hacia OID4VP real.
- Agregar nonce, autenticación y Presentation Definition.
- Añadir observabilidad y auditoría de sesiones.
