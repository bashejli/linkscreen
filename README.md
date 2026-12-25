# MultiView

Përdor telefonin, tabletin ose laptopin si ekran për PC-në me Windows.
Faza 1: Mirror Screen, lidhje me QR ose kod 6-shifror.

## Instalimi
1. Krijo një projekt Supabase.
2. Web: krijo `web/.env.local` me `NEXT_PUBLIC_SUPABASE_URL` dhe `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Desktop: kopjo `desktop/config.example.js` si `desktop/config.js` dhe plotësoje.

```
cd web && npm install && npm run dev
cd desktop && npm install && npm start
```

## Licenca
MIT