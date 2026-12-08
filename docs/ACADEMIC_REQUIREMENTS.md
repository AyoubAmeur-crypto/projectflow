# Traçabilité des exigences du projet 2

| Exigence | Mise en œuvre | Commande ou observation | Résultat |
| --- | --- | --- | --- |
| Application web Python et Flask | [app.py](../verification-service/app.py) et services | Vérificateur Flask dans Compose, `/health`, `/api/verify` | HTTP 200 sur la pile saine. HTTP 503 pendant l’arrêt de Nginx |
| Tests Pytest et rapports | [Tests Flask](../verification-service/tests/test_app.py) | `python -m pytest --junitxml=../reports/verifier.xml --cov=app --cov=services` | 12 tests réussis, couverture lignes 100 % pour les deux modules |
| Versionnement Git | [Règles Git](../.gitignore) et [guide SCM](CI_CD_GUIDE.md#dépôt-secrets-et-déclenchement) | `git init`, `git remote -v` | Dépôt local initialisé. Le répertoire fourni ne contenait ni historique Git ni remote |
| Récupération GitHub | [Jenkinsfile](../Jenkinsfile), `checkout scm` | Configurer **Pipeline script from SCM**, puis lancer le job | Checkout validé sur un dépôt Git de répétition. URL et branche GitHub en attente |
| Installation automatique | [Jenkinsfile](../Jenkinsfile), étape Install Dependencies | `npm ci` et `python -m venv` avec installation des exigences | Étape réussie sur l’agent Jenkins |
| Tests automatiques | [Jenkinsfile](../Jenkinsfile), étape Quality Checks and Tests | Vitest avec JUnit et couverture, Pytest avec JUnit et couverture | Jenkins JUnit indique 37 réussites, aucun échec et aucun test ignoré |
| Compilation et conteneurisation | [Frontend](../frontend/Dockerfile), [backend](../backend/Dockerfile), [Flask](../verification-service/Dockerfile) | `docker build` pour les trois images | Trois builds réussis |
| Publication Docker Hub | [Script d’authentification et de publication](../scripts/docker-hub.sh) | Étape Push to Docker Hub, credential `dockerhub-credentials` | Trois images publiées sur un registre local. Publication Docker Hub en attente du compte et du jeton |
| Pull des images publiées | [Jenkinsfile](../Jenkinsfile) et [script](../scripts/docker-hub.sh) | `docker compose pull` via `deploy.sh` pendant la répétition locale | Pull réussi pour les deux tags du registre local. Pull Docker Hub en attente |
| Déploiement et persistance | [Compose](../compose.prod.yaml), [deploy.sh](../scripts/deploy.sh) | `bash scripts/deploy.sh` puis changement de tag et rollback | Quatre services sains. Enregistrement MySQL conservé après les deux opérations |
| Vérification automatique | [verify-deployment.sh](../scripts/verify-deployment.sh) | `bash scripts/verify-deployment.sh` et Playwright contre 8082 | Contrôles HTTP/SQL réussis, 3 tests navigateur réussis. Smoke test en échec pendant la panne puis réussi après restauration |
| Jenkins local et pipeline déclaratif | [Jenkins Compose](../jenkins/compose.yaml) et [Jenkinsfile](../Jenkinsfile) | Démarrage du contrôleur, connexion de l’agent, validateur déclaratif | Jenkins 2.580.3 sur 8081, agent WebSocket en ligne, Jenkinsfile validé |
| Déclenchement GitHub | [Guide](CI_CD_GUIDE.md#dépôt-secrets-et-déclenchement), polling dans le Jenkinsfile | Premier build manuel puis polling ou webhook `/github-webhook/` | Configuration documentée. Livraison GitHub en attente d’un dépôt et d’une URL Jenkins accessible si webhook |

Le projet 2 utilise Flask pour la vérification, avec des tests Pytest dédiés. Le projet 1 maintient Express pour l’API métier. [Captures et preuves locales](evidence/README.md).
