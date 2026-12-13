# myJournal

[![CI](https://github.com/lucie-valette/myJournal/actions/workflows/ci.yml/badge.svg)](https://github.com/lucie-valette/myJournal/actions/workflows/ci.yml)
[![CodeQL](https://github.com/lucie-valette/myJournal/actions/workflows/codeql.yml/badge.svg)](https://github.com/lucie-valette/myJournal/actions/workflows/codeql.yml)
[![Release](https://img.shields.io/github/v/release/lucie-valette/myJournal?label=version&color=ff6fa3)](https://github.com/lucie-valette/myJournal/releases)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-c8b8ff)](LICENSE)

Mon petit journal intime et de motivation 🌸

Chaque jour, on écrit quelques lignes, on choisit les emojis qui résument sa journée et on
coche ses petites habitudes (sport, études, 2 L d'eau…). On retrouve ensuite ses humeurs sur un
calendrier et la régularité de chaque habitude sur des grilles façon « contributions GitHub ».
Mochi, la mascotte, encourage au fil des cases cochées.

![Page du jour](docs/captures/page-du-jour.png)

## Fonctionnalités

- **Page du jour** : texte enregistré automatiquement, jusqu'à 5 emojis d'humeur (palette ou
  emoji libre), navigation de jour en jour (`Alt + ←` / `Alt + →`).
- **Cases à cocher personnalisables** : sections colorées (Sport, Boire, Études…) avec leur
  couleur et leur emoji, cases à ajouter, renommer, réordonner ou supprimer.
- **Calendrier** : les humeurs de chaque jour, les pages écrites et les cases cochées du mois.
- **Suivi** : une grille par case ou par section sur 1, 3, 6 ou 12 mois, avec série en cours,
  record et régularité.
- **Mobile** : navigation en bas de l'écran, tout reste utilisable au pouce.

| Calendrier                                  | Suivi                             | Mes cases                                 |
| ------------------------------------------- | --------------------------------- | ----------------------------------------- |
| ![Calendrier](docs/captures/calendrier.png) | ![Suivi](docs/captures/suivi.png) | ![Mes cases](docs/captures/mes-cases.png) |

## Lancer myJournal chez soi

Tout tourne en local avec Docker, sans service payant ni nom de domaine.

```bash
docker compose up -d
```

L'application est disponible sur <http://localhost:3000>. Les données sont gardées dans le
volume Docker `myjournal-data`. Sans cloner le dépôt :

```bash
docker run -d --name myjournal -p 3000:3000 -v myjournal-data:/data \
  ghcr.io/lucie-valette/myjournal:latest
```

Les variables d'environnement disponibles :

| Variable    | Par défaut    | Rôle                                       |
| ----------- | ------------- | ------------------------------------------ |
| `PORT`      | `3000`        | Port d'écoute du serveur                   |
| `HOST`      | `0.0.0.0`     | Adresse d'écoute                           |
| `DATA_DIR`  | `/data`       | Dossier de la base SQLite (`myjournal.db`) |
| `WEB_DIR`   | `/app/public` | Dossier du build du front servi par l'API  |
| `LOG_LEVEL` | `info`        | Niveau de logs (`debug`, `info`, `warn`…)  |

Pour sauvegarder ses données : `docker cp myjournal:/data/myjournal.db ./sauvegarde.db`.

## Développement

Prérequis : Node.js 22.13 ou plus récent (24 recommandé, voir `.nvmrc`).

```bash
npm install
npm run dev:api   # API sur http://localhost:3000
npm run dev:web   # Front sur http://localhost:5173 (redirige /api vers l'API)
```

| Commande                | Rôle                                                    |
| ----------------------- | ------------------------------------------------------- |
| `npm run lint`          | ESLint sur tout le dépôt                                |
| `npm run format:check`  | Vérifie le formatage Prettier                           |
| `npm run typecheck`     | Vérifie les types TypeScript (API, front, tests e2e)    |
| `npm test`              | Tests unitaires et d'API (Vitest)                       |
| `npm run test:coverage` | Tests avec couverture et seuils minimaux                |
| `npm run test:e2e`      | Tests de bout en bout Playwright (ordinateur et mobile) |
| `npm run build`         | Build de l'API et du front                              |

### Organisation

```
apps/
  api/      API Fastify + SQLite (node:sqlite), migrations, validation zod
  web/      Application React + Vite, identité « carnet à gommettes »
e2e/        Parcours Playwright
.github/    Workflows CI/CD et Dependabot
```

```mermaid
flowchart LR
  navigateur[Navigateur] -->|/ et /assets| api
  navigateur -->|/api/*| api
  subgraph conteneur[Image Docker]
    api[API Fastify] --> front[Build React]
    api --> db[(SQLite /data)]
  end
```

## Pipeline CI/CD

Le cœur du projet : chaque modification passe par une chaîne de contrôles automatiques, et
chaque version taguée est livrée sous forme d'image Docker multi-architecture.

```mermaid
flowchart LR
  push[Push / PR] --> qualite[Qualité<br/>Prettier · ESLint · tsc]
  push --> commits[Commits<br/>commitlint]
  push --> workflows[Workflows<br/>actionlint]
  push --> tests[Tests Node 22 et 24<br/>Vitest + couverture]
  qualite --> build[Build]
  tests --> build
  qualite --> docker[Image Docker<br/>hadolint · fumée · e2e · Trivy]
  tests --> docker
  tag[Tag vX.Y.Z] --> ci[CI complète] --> image[GHCR amd64 + arm64<br/>SBOM · provenance]
  tag --> version[Tag = version]
  version --> image
  image --> release[Release GitHub<br/>changelog git-cliff]
```

| Workflow                                       | Déclencheur                       | Ce qu'il fait                                                                                                                                                                         |
| ---------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`ci.yml`](.github/workflows/ci.yml)           | push sur `main`, pull requests    | Formatage, lint, types, messages de commit, lint des workflows, tests sur Node 22 et 24 avec seuils de couverture, build, image Docker testée (fumée + Playwright) et scannée (Trivy) |
| [`release.yml`](.github/workflows/release.yml) | tag `vX.Y.Z`                      | Relance la CI, vérifie que le tag correspond aux `package.json`, publie l'image sur GHCR (amd64 + arm64, SBOM, attestation de provenance) puis crée la release avec son changelog     |
| [`codeql.yml`](.github/workflows/codeql.yml)   | push, pull requests, chaque lundi | Analyse de sécurité CodeQL du JavaScript et du TypeScript                                                                                                                             |
| [Dependabot](.github/dependabot.yml)           | chaque lundi                      | Pull requests groupées de mises à jour npm et GitHub Actions                                                                                                                          |

Quelques choix :

- **Actions épinglées par SHA** (avec la version en commentaire) pour éviter qu'un tag déplacé
  injecte du code dans la pipeline ; Dependabot les tient à jour.
- **Permissions minimales** : `contents: read` par défaut, droits supplémentaires accordés job
  par job (`packages: write` pour GHCR, `security-events: write` pour les rapports SARIF).
- **La CI teste l'image livrée**, pas seulement le code : le test de fumée et les tests
  Playwright tournent contre le conteneur construit.
- **Image durcie** : utilisateur non root, npm et yarn retirés de l'image finale, `HEALTHCHECK`,
  build du JavaScript sur la plateforme native pour accélérer l'arm64.
- **Gratuit de bout en bout** : GitHub Actions et GHCR sont gratuits pour un dépôt public.

### Publier une version

```bash
npm version 1.1.0 --workspaces --include-workspace-root --no-git-tag-version
npm run changelog -- --tag v1.1.0
git commit -am "chore(release): version 1.1.0"
git tag -a v1.1.0 -m "myJournal 1.1.0"
git push origin main v1.1.0
```

Le workflow `release.yml` s'occupe du reste. Au premier envoi, l'image apparaît dans l'onglet
_Packages_ du profil GitHub : on peut la rendre publique depuis ses réglages.

### Réglages GitHub conseillés

Dans _Settings → Branches_, une règle de protection sur `main` qui exige les vérifications
`Qualité du code`, `Tests (Node 24)`, `Image Docker et tests de bout en bout` et
`Analyse du code (JavaScript / TypeScript)` avant toute fusion.

## Conventions

- Commits au format [Conventional Commits](https://www.conventionalcommits.org/fr/), en
  français : `feat(web): ajout du calendrier`. Vérifiés en local (husky + commitlint) et en CI.
- Une branche par sujet (`feature/…`, `ci/…`, `test/…`), fusionnée dans `main`.
- Versions selon [SemVer](https://semver.org/lang/fr/), changelog généré : voir
  [CHANGELOG.md](CHANGELOG.md).

## Licence

[MIT](LICENSE) © 2026 Lucie Valette
