# VitalOS · Smart Logging

Der Prototyp erfasst Freitext und Tags, zeigt begründete Skill-Zuordnungen und speichert Einträge im Browser. Observe erlaubt einen Smart Log pro Woche. Manuelle Einträge sind unabhängig vom Kontingent möglich. Operate mit Gemini oder Vertex AI ist vorgesehen.

[Privater Prototyp](https://vitalos-journal-prototyp.nimmdaniel.chatgpt.site) · Sites-Quellstand `61a1621710821ec0cd734f712b09152faff56ad0`

## Lokal starten

Node.js ab 22.13 verwenden.

```sh
cd website/vitalos-smart-logging
npm ci
npm run dev
```

`npm run check` prüft TypeScript. `npm run build` erstellt einen lokalen Build in diesem Ordner unter `dist/`. Der Build ist für lokale Vorschauen gedacht. Der private Onlinezugriff wird von der bereitgestellten Site geregelt.
