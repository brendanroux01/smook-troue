# Tharina & Jeroen se troue-webwerf

Vite + React webwerf met Supabase (projek `smook-troue`) vir RSVP, gaste en foto's.

- `npm install` en dan `npm run dev` om plaaslik te loop.
- `VITE_DEMO=1 npm run dev` loop sonder Supabase (data bly in die blaaier).
- Al die teks is in `src/content.js`. Waar `TBC` staan, wys die webwerf "Nog te bevestig".
- Databasis-skema: `supabase/migrations/001_skema.sql`.
- Admin: `/admin` (net e-posadresse in die `admins`-tabel kry toegang).
- Gaste se persoonlike RSVP-skakel: `/rsvp/KODE`. Foto-oplaai (QR-kode): `/oplaai`.

## Aanlyn sit (Vercel)
Vercel herken Vite self (build `npm run build`, output `dist`). Die Supabase-adres en publishable sleutel is reeds ingebou; `VITE_SUPABASE_URL`/`VITE_SUPABASE_KEY` kan dit oorskryf.
