# SpectraNorm Customer Portal

Customer portal voor SpectraNorm meetapparatuur en fleet management.

## Features

- **Dashboard** - Real-time meetdata en systeemstatus
- **Fast Start** - Snelle kalibratie en meetprocedures  
- **Rapporten** - Meetrapporten en data export
- **Instellingen** - Device configuratie en gebruikersbeheer

## Quick Start

```bash
npm install
npm start
```

## Build voor Production

```bash
npm run build
```

## Endpoints

- `/` - Customer dashboard
- `/fast-start` - Snelle meetprocedures
- `/dashboard` - Uitgebreid dashboard

## API Integratie

- WebSocket verbinding met SpectraNorm API
- Real-time meetdata streaming  
- Device control en configuratie