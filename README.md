# VitalOS · Smart Logging

Anmelde-Seite mit Demo. Rechts steht der Google-Login der VitalOS-Shell (Firebase `fitness-aos`), links die Smart-Logging-Demo. Ohne Anmeldung ist die Demo eine Vorschau mit Beispieleinträgen, Speichern ist gesperrt. Mit Anmeldung speichert die Demo Einträge im Browser (`localStorage`).

Smart Logging ordnet Freitext und Tags per lokalen Regeln einem Skill zu. Observe erlaubt einen Smart Log pro Woche, manuelle Einträge zählen nicht dazu. KI-Vorschläge (Operate, Gemini/Vertex) sind nicht gebaut.

## Starten

Node.js ab 22.13.

```sh
npm ci
npm run dev      # http://127.0.0.1:5173
npm run check    # TypeScript
npm run build    # dist/
```

## Login

`src/auth.ts` nutzt die öffentliche Web-Konfiguration von `fitness-aos`. Die Domain, auf der die Seite läuft, muss in Firebase Auth unter „Autorisierte Domains“ stehen, sonst meldet der Login `auth/unauthorized-domain`. `localhost` ist schon drin.
