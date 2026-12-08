# ProjectFlow

ProjectFlow est une application de gestion de projets et de tâches pour un espace de travail de démonstration. Elle propose un tableau Kanban, une vue liste, des filtres, des commentaires et la gestion des membres.

Le projet utilise **React et Express en TypeScript**, avec **Nginx et MySQL 8.0**. Express remplace Flask à la demande du porteur du projet. Cet écart par rapport au sujet académique doit être validé par l’enseignant.

## Démarrage

Docker Desktop avec Docker Compose est requis. Node.js 22 ou 24 et npm sont nécessaires pour exécuter les tests hors conteneur.

```powershell
Copy-Item .env.example .env
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
curl.exe -fsS http://localhost:8080/api/health
```

Ouvrir [ProjectFlow](http://localhost:8080). Le fichier `.env` définit `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` et `MYSQL_ROOT_PASSWORD`. Utiliser des valeurs locales et garder ce fichier hors du dépôt.

## Architecture

```text
Navigateur → localhost:8080 → frontend (Nginx :80, React)
                                 └─ /api/ → backend (Express :5000)
                                                └─ db (MySQL :3306)
                                                       └─ mysql-data
```

Le réseau Compose permet à Express de joindre MySQL via `db`. Seul Nginx publie un port sur l’hôte. MySQL exécute `database/init.sql` lors de l’initialisation d’un volume vide. Les données persistent après `docker compose down` puis `docker compose up -d`. La commande `docker compose down -v` supprime le volume et ses données.

## API et tests

L’API fournit les routes de santé, de projets, de tâches, de déplacement, de membres et de commentaires. [Contrat API](docs/API.md).

Dans chacun des dossiers `backend` et `frontend` :

```text
npm ci
npm run typecheck
npm run lint
npm run build
npm test
```

Dans `tests/e2e`, avec la pile en cours d’exécution :

```text
npm ci
npx playwright install chromium
npx playwright test
```

## Captures

- [Tableau de bord sur ordinateur](docs/screenshots/app-desktop.png)
- [Tableau de bord sur mobile](docs/screenshots/app-mobile.png)
- [Référence et attribution Figma](docs/FIGMA_ASSETS.md)

## Projet 2 · Jenkins

Pour démarrer la démonstration locale de ProjectFlow et de Jenkins depuis PowerShell, exécuter cette commande à la racine du projet.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-demo.ps1
```

Le script démarre Nginx, Express, MySQL et le contrôleur Jenkins. Il redémarre l’agent Jenkins s’il est déjà configuré, puis affiche les conteneurs et vérifie les points d’accès. La [configuration initiale de l’agent](docs/CI_CD_GUIDE.md#jenkins-local) est nécessaire sur une nouvelle instance Jenkins.

Le pipeline teste React, Express et le vérificateur Flask, construit trois images puis utilise les images publiées pour le déploiement. Le contrôleur Jenkins écoute sur le port 8081 et la pile de déploiement utilise le port 8082 par défaut.

- [Installation, pipeline et rollback](docs/CI_CD_GUIDE.md)
- [Exigences académiques et état des vérifications](docs/ACADEMIC_REQUIREMENTS.md)
