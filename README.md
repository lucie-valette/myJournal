# myJournal

Mon petit journal intime et de motivation 🌸

Chaque jour, on écrit quelques lignes, on choisit les emojis qui résument sa
journée et on coche ses petites habitudes (sport, études, eau…). Des vues
d'ensemble permettent ensuite de revoir ses humeurs sur un calendrier et de
suivre ses habitudes jour après jour, à la manière des contributions GitHub.

> 🚧 Projet en cours de construction.

## Lancer myJournal chez soi

Il suffit de Docker, tout tourne en local et gratuitement :

```bash
docker compose up -d
```

L'application est alors disponible sur <http://localhost:3000>. Les données
sont conservées dans le volume Docker `myjournal-data`.

## Développement

```bash
npm install
npm run dev:api   # API sur http://localhost:3000
npm run dev:web   # Front sur http://localhost:5173
```

## Structure

```
apps/
  api/   API Fastify + SQLite
  web/   Application React + Vite
```
