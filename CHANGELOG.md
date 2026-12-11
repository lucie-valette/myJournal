# Journal des modifications

Toutes les évolutions notables de myJournal sont listées ici.

## [0.1.0] - 11/12/2026

### ✨ Nouveautés

- **api** : Socle du serveur Fastify avec route de santé
- **api** : Base SQLite et système de migrations
- **web** : Initialisation de l'application React avec Vite et le routage
- **api** : Routes des entrées du journal (texte et humeurs)
- **web** : Page du jour avec navigation et sauvegarde automatique
- **web** : Sélecteur d'emojis d'humeur et Mochi qui réagit

### 🎨 Interface

- **web** : Identité visuelle « carnet à gommettes » et mascotte Mochi

### 🧪 Tests

- **api** : Tests de la configuration, de la route de santé et des migrations
- **api** : Tests des entrées et de la validation des dates

### ⚙️ CI/CD et build

- Workflow d'intégration continue (qualité, tests, build)
- Vérification des messages de commit et lint des workflows
- Configuration de dependabot pour npm et les actions GitHub
- Dockerfile multi-étapes, l'API sert le build du front
- Docker compose pour l'auto-hébergement
- Build de l'image, hadolint, test de fumée et scan Trivy
- Publication de l'image sur GHCR et release GitHub sur tag

### 🧹 Maintenance

- Initialisation du monorepo myJournal
- Configuration commune TypeScript, ESLint et Prettier
- Hooks git avec husky, lint-staged et commitlint
