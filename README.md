# LinkScreen

Use your phone, tablet or laptop as a screen for your Windows PC.
Phase 1: Mirror Screen, pairing by QR code or 6-digit code.

## Setup
1. Create a Supabase project.
2. Web: create `web/.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Desktop: copy `desktop/config.example.js` to `desktop/config.js` and fill it in.

```
cd web && npm install && npm run dev
cd desktop && npm install && npm start
```

## License
MIT