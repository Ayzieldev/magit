# STAR Assessment Backend (Phase 3)

Run locally:

- cd star-assessment-Backend
- npm install
- npm start

Endpoints:
- POST /submit { name, email, company?, role?, data, tag? }
- GET /generate-pdf?name=...&data=<url-encoded-JSON>

Notes:
- Rate-limited 5 requests/IP/hour
- HTTPS should be enforced at proxy/CDN in production
- No PII is logged beyond minimal request metadata
