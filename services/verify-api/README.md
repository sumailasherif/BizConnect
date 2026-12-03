# BizKonet Self-Hosted Identity Verification API (`services/verify-api`)

FastAPI microservice that runs the full identity verification pipeline on your own server:

1. **ID & Passport OCR**:
   - **Passports**: `PassportEye` (Tesseract MRZ + ICAO 9303 check-digit validation)
   - **Mauritian National ID Cards (NIC)**: `RapidOCR` (ONNX PaddleOCR) + 14-char NIC pattern extraction
2. **Passive Anti-Spoofing / Liveness**:
   - `DeepFace` built-in Silent-Face-Anti-Spoofing (`MiniFASNet`) to reject printed photos, screen replays, and video spoofs
3. **Selfie-to-ID Face Matching**:
   - `DeepFace.verify` with **ArcFace** (MIT-permissive weights, cosine similarity)
4. **Zero PII Retention**:
   - Temporary images are deleted in a `finally:` block before the HTTP response is returned. Raw ID numbers are never logged.

## Run Locally with Docker

```bash
cd services/verify-api
docker build -t bizkonet-verify-api .
docker run -p 8080:8080 -e VERIFY_API_SECRET=change-me-long-random-secret bizkonet-verify-api
```

Check health:
```bash
curl http://localhost:8080/health
```

## Deploy (Railway / Render / Fly.io / VPS)
- Recommended RAM: **2–4 GB** (CPU only; no GPU needed).
- Set `VERIFY_API_SECRET` on the Python service.
- In your Next.js / Vercel environment variables, set:
  - `VERIFY_SERVICE_URL=https://your-verify-api-host`
  - `VERIFY_API_SECRET=<same secret>`

When `VERIFY_SERVICE_URL` is set, `POST /api/verify/resell` automatically switches `/verify` to server-side verification. When omitted, `/verify` seamlessly uses the existing on-device browser flow.
