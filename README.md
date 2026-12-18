# Website ESPYRO

React + Vite + Tailwind CSS v4.

## Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil build di folder dist/
```

## Struktur

- `src/App.tsx` — semua halaman (Home, About, Hangar, Flight Log, Crew, Research, Partners, Contact) dan datanya
- `src/Aircraft3D.tsx` — model 3D Fixed Wing dan LELA (three.js)
- `src/index.css` — warna, font, dan animasi
- `public/` — logo, logo sponsor, foto hero, peta orthophoto

## Deploy

Hubungkan folder ini ke Vercel (framework: Vite). Peta Google Maps dan kompas di hero
baru berfungsi penuh setelah website online.
