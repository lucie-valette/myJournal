# Journal des modifications

Toutes les évolutions notables de myJournal sont listées ici.

## [1.0.0] - 13/12/2026

### ✨ Nouveautés

- **api** : Statistiques des cases avec séries en cours et records
- **web** : Grilles de suivi des cases façon contributions GitHub
- **web** : Séries en cours, records et régularité de chaque case

### 🐛 Corrections

- **web** : Ne plus perdre le texte tapé pendant l'enregistrement des humeurs

### 🧪 Tests

- **web** : Tests du découpage des grilles et des niveaux d'intensité
- **e2e** : Parcours de bout en bout avec Playwright (ordinateur et mobile)
- **e2e** : Un jour différent à chaque tentative pour des relances indépendantes

### ⚙️ CI/CD et build

- Tests de bout en bout sur l'image Docker construite
- Analyse de sécurité CodeQL sur main, les pull requests et chaque semaine

### 📝 Documentation

- README complet (installation, développement, pipeline CI/CD, captures)

### 🧹 Maintenance

- Le changelog généré par git-cliff n'est plus reformaté par Prettier

## [0.2.0] - 12/12/2026

### ✨ Nouveautés

- **api** : Sections colorées, cases à cocher et coches du jour
- **web** : Gestion des sections et des cases avec choix de couleur
- **web** : Cases du jour par section, progression et encouragements de Mochi
- **web** : Calendrier mensuel des humeurs et des cases cochées

### 🐛 Corrections

- **api** : Ne plus exposer la date de création des sections

### 🧪 Tests

- **api** : Tests des sections, des cases et des coches
- **web** : Vitest et Testing Library, tests des utilitaires, composants et hooks

### ⚙️ CI/CD et build

- Seuils de couverture pour l'API et le front

### 🧹 Maintenance

- Formatage Prettier du changelog de la version 0.2.0

## [0.1.0] - 11/12/2026

### ✨ Nouveautés

- **api** : Socle du serveur Fastify avec route de santé
- **api** : Base SQLite et système de migrations
- **web** : Initialisation de l'application React avec Vite et le routage
- **api** : Routes des entrées du journal (texte et humeurs)
- **web** : Page du jour avec navigation et sauvegarde automatique
- **web** : Sélecteur d'emojis d'humeur et Mochi qui réagit

### 🐛 Corrections

- **docker** : Dockerfile conforme à hadolint et rapport Trivy envoyé seulement s'il existe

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


