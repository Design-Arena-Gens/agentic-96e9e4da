# Zahnarzt Voice Agent

Ein webbasiertes Voice-Agent-Dashboard für Zahnarztpraxen, das eingehende Anrufe automatisiert beantwortet, Termine verwaltet, Weiterleitungen vorbereitet und Gesprächsdaten in Google Sheets dokumentiert. Die Anwendung basiert auf Next.js 14 mit App Router und lässt sich auf Vercel bereitstellen.

## ✨ Features

- Live Voice-Interface mit Web Speech API für Spracheingabe und -ausgabe
- Konversationslogik für FAQ-Antworten, Terminverschiebungen, Stornierungen und neue Anfragen
- Automatische Erkennung von Weiterleitungswünschen zum Praxisteam (Twilio-Integration vorbereitet)
- Speicherung von Anrufdaten (Name, Telefonnummer, Anliegen, Dauer, Intent) in Google Sheets
- Live-Metriken (Weiterleitungsrate, durchschnittliche Dauer, letzte Anrufe)
- Tailwind CSS für modernes UI, responsive Layout

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Die App läuft anschließend auf `http://localhost:3000`.

### Produktions-Build

```bash
npm run build
npm start
```

## 🔐 Environment Variablen

Kopiere `.env.local.example` nach `.env.local` und fülle alle Werte aus.

```bash
cp .env.local.example .env.local
```

Erforderlich:

- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_CALLER_ID`

> Google: Service Account mit Zugriff auf das Ziel-Spreadsheet anlegen (JWT).  
> Twilio: Call Forwarding wird nur aktiv, wenn gültige Credentials gesetzt sind.

## 🧩 Projektstruktur

```
├── app/
│   ├── api/               # Agent-, Metrics- und Logging-Routen
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/            # VoiceAgent, Metrik-Karten, Wissensbasis
├── lib/                   # Agent-Logik, Knowledge Base, Google Sheets, Metrics Store
├── types/
├── package.json
└── tailwind.config.ts
```

## ✅ Tests & Qualität

- `npm run lint` – Next.js Linting
- `npm run typecheck` – TypeScript Strictness

## 📦 Deployment (Vercel)

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-96e9e4da
```

Nach einigen Sekunden die Applikation verifizieren:

```bash
curl https://agentic-96e9e4da.vercel.app
```

## 📄 Lizenz

MIT
