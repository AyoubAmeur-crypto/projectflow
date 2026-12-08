# Exécution locale · 8 décembre 2026

## Tests et constructions

| Contrôle | Résultat |
| --- | --- |
| `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` | Réussis dans `frontend` et `backend` |
| `npm.cmd test -- --reporter=default --reporter=junit --outputFile.junit=../reports/frontend.xml --coverage` | 2 tests réussis, JUnit et couverture générés |
| `npm.cmd test -- --reporter=default --reporter=junit --outputFile.junit=../reports/backend.xml --coverage` | 23 tests réussis, JUnit et couverture générés |
| `.venv/Scripts/python.exe -m pytest --junitxml=../reports/verifier.xml --cov=app --cov=services --cov-report=term-missing --cov-report=xml:../reports/verifier-coverage.xml` | 12 tests réussis en 1,57 s, couverture lignes 100 % |
| Playwright, `E2E_BASE_URL=http://localhost:8082` | 3 tests réussis en 11,4 s |
| `docker build` | Les trois images se sont construites. Les installations npm ont signalé des alertes d’audit et Vite a signalé la taille du bundle |

## Jenkins

```text
HTTP/1.1 200 OK
X-Jenkins: 2.580.3
Agent projectflow-linux is online (executors=1)
Jenkinsfile successfully validated.
```

L’image de l’agent a exécuté Node 22.17.1, npm 10.9.2, Python 3.13.5, Git 2.47.3 et Compose 5.0.1. L’utilisateur `jenkins` (UID 1000) a joint le démon Docker 29.9.3 via le socket local.

Le build Jenkins `ProjectFlow-CI-Rehearsal #1` a utilisé un dépôt Git temporaire sur le réseau Docker privé de Jenkins. Il a exécuté Checkout, Install Dependencies, Quality Checks and Tests et Build Applications. Jenkins a publié **37 tests réussis, 0 en échec, 0 ignoré**. La construction d’images dans Jenkins s’est arrêtée sur le contrôle du namespace Docker Hub laissé vide. Jenkins a enregistré `FAILURE` et ignoré les étapes de publication et de déploiement. Le job de répétition a été désactivé après le build.

## Registre local et déploiement

Images publiées sur `127.0.0.1:5501`, puis récupérées au moyen de `bash scripts/deploy.sh` :

| Image | Digest observé pour `ci-validation-1` |
| --- | --- |
| projectflow-frontend | `sha256:82f79eaf97c5f614c03730d77356f5be89d97386fdc95924cb7fb9b7d309926a` |
| projectflow-backend | `sha256:755297458fd81a4d0ef29b62abc01f64894553c90cbcb59215ade7ecc4eaf9b0` |
| projectflow-verifier | `sha256:2c046ebc0ad2971f455d6bcaa0fc4b65990a8e850bc67a484d0a070016773a95` |

Les quatre conteneurs du projet `projectflow-ci-validation` sont devenus sains. Seul le frontend de cette pile publie `127.0.0.1:8082→80`. La pile initiale continue de répondre à `curl.exe -fsS http://localhost:8080/api/health`, avec `database: connected`.

Extrait du smoke test :

```text
MySQL: healthy
/health: HTTP 200 {"status": "ok"}
/api/verify: HTTP 200 {"components": {"backend": {"status": "ok"}, "frontend": {"status": "ok"}, "projects": {"status": "ok"}, "proxy": {"status": "ok"}}, "status": "ok"}
```

Le test de persistance a créé le projet temporaire 6 dans le volume isolé `projectflow-ci-validation_mysql-data`. Après `bash scripts/deploy.sh ci-validation-2`, le conteneur frontend a été remplacé et le même projet est resté lisible via l’API. Après `bash scripts/deploy.sh ci-validation-1`, le projet est resté lisible. L’arrêt volontaire de Nginx a donné HTTP 503 sur `/api/verify` et un code de sortie 1 après six essais. Après le redémarrage de Nginx, la vérification est revenue à HTTP 200 et la suppression du projet temporaire a renvoyé HTTP 204.
