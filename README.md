# Nocturn — Mafia × Town of Salem

Aplicație web mobile-first (**PWA**) pentru jocul hibrid **Mafia × Town of Salem**, jucat **față în față** cu prietenii. Telefonul înlocuiește moderatorul uman: învârte ruleta de roluri, coordonează fazele nopții cu **Narator Audio (RO) + ploaie ambientală anti-leak**, afișează **ecran OLED negru** când dormi și rezolvă automat toate regulile, **Last Will**-urile, **Death Note**-urile și voturile cu **Trial**.

## Caracteristici principale

- **18 roluri unice** (`9 Town` · `6 Mafia` · `3 Neutral`), împărțite matematic în **6 grupuri Investigator × 3** *(exact 1 rol de Mafia în fiecare grup)*.
- **Auto-echilibrare 4 → 24 jucători** cu 3 moduri: **`Clasic`** (liste fixe exacte), **`Ranked`** (sloturi dinamice cu *claim space* și faze fantomă anti-leak) și **`Custom`**.
- **Protecție zero-duplicate Town** până la 13–15 jucători (iar dublurile la grupuri mari se trezesc secvențial `#1` / `#2` ca să nu se confirme accidental cu ochii deschiși).
- **Jester solo-win instant** la linșaj ziua, **Executioner** cu țintă secretă (niciodată Mayor), **Blackmailer** adaptat IRL, **Framer**, **Consigliere**, **Consort**, **Veteran**, **Bodyguard**, **Mayor (×3 vot)**, **Lookout**, **Escort**, **Vigilante**, **Serial Killer**.
- **Last Will cu Quick-Tags** (3 tap-uri rapide pe telefon afară!) + **Death Note** + **Ghid & Notițe private de claim-uri** + **Timeline complet noapte-cu-noapte** la final.
- **Anti-cheat autoritativ:** serverul filtrează starea pentru fiecare jucător — nimeni nu poate vedea în browser rolurile sau testamentele celorlalți.
- **Reconectare automată** dacă ți se blochează telefonul sau dai refresh, plus **boți demo** în lobby ca să poți testa singur orice număr de jucători.

## Structura proiectului

- `packages/engine` — motorul pur TypeScript (`roles`, `balancer`, `nightSteps`, `resolver`, `victory`, `view`) + 18 teste automate (`Vitest`).
- `apps/server` — server realtime **Node.js + Express + Socket.IO** (servește și aplicația web compilată în producție).
- `apps/web` — interfață **React + Vite + TypeScript + Tailwind (PWA)**, cu `Web Audio API` (ploaie & gonguri sintetizate) și `Web Speech API` (narator RO).

## Cum rulezi local

> Asigură-te că ai **Node.js 20+** instalat (`npm install` o singură dată).

```bash
# Dezvoltare (server pe :3001 + web pe :5173, accesibil și din Wi-Fi)
npm run dev

# Build de producție (un singur server pe :3001)
npm run build
npm start

# Rulează testele motorului de joc
npm test
```

### Jucat pe Wi-Fi cu prietenii
1. Pornește `npm run dev` (sau `npm run build && npm start`) pe laptop.
2. Creează o cameră și apasă **Cod QR** — aplicația detectează automat IP-ul local din rețeaua Wi-Fi (`192.168.x.x`), iar prietenii intră direct scanând QR-ul cu camera telefonului.

### Publicat gratuit pe Render.com (4G / 5G — fără card)
Aplicația rulează ca **un singur serviciu Node.js** (servește automat `apps/web/dist` + Socket.IO WebSockets pe `process.env.PORT`) și include blueprint-ul **`render.yaml`** (regiunea **Frankfurt**, Node 22, `/api/health`).

1. Urcă proiectul într-un repository pe **GitHub**.
2. Intră pe [render.com](https://render.com) → **New +** → **Blueprint** (selectează repo-ul, citește automat `render.yaml`) **sau** **New +** → **Web Service** *(Plan: Free, Region: Frankfurt)*:
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. După ~2–3 minute primești linkul `https://nocturn-mafia.onrender.com` (îl poți partaja și prin **Cod QR** direct din lobby!).
   - *Notă plan gratuit:* serverul intră în repaus după 15 minute fără jucători; la prima deschidere durează ~30–40s să se trezească, apoi merge instant tot meciul.
4. Pe telefon, prietenii pot folosi **Add to Home Screen / Instalează aplicația** ca să o deschidă full-screen ca PWA.

## Cele 6 grupuri Investigator

1. `Doctor / Framer / Serial Killer`
2. `Bodyguard / Lookout / Godfather`
3. `Investigator / Mayor / Consigliere`
4. `Sheriff / Executioner / Blackmailer`
5. `Vigilante / Veteran / Mafioso` *(și rezultatul fals aplicat de Framer)*
6. `Escort / Consort / Jester`
