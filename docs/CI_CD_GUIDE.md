# Projet 2 · Intégration et déploiement continus

ProjectFlow utilise React, Express, Nginx et MySQL. Le vérificateur Flask fournit l’application Python du projet 2 et contrôle les réponses réelles du frontend, d’Express et de l’API proxifiée. Le fichier `compose.yaml` reste l’entrée du projet 1 sur le port 8080. Le déploiement Jenkins utilise `compose.prod.yaml` et le port 8082 par défaut.

```mermaid
flowchart LR
    GH[GitHub] --> J[Contrôleur Jenkins · 8081]
    J --> A[Agent Linux dédié]
    A -->|Tests et images| H[Docker Hub]
    H -->|Pull des tags publiés| A
    A -->|Docker Compose| F[Nginx et React · 8082]
    F --> E[Express]
    E --> D[(MySQL et volume persistant)]
    V[Vérificateur Flask interne] --> F
    V --> E
    A -->|Vérification| V
```

## Jenkins local

Utiliser Docker Desktop en mode conteneurs Linux ou Docker Engine avec Compose v2. Depuis la racine du dépôt, démarrer le contrôleur.

```bash
docker compose -f jenkins/compose.yaml up -d --build controller
docker compose -f jenkins/compose.yaml logs --tail=50 controller
```

1. Ouvrir [Jenkins](http://localhost:8081). Pour déverrouiller l’assistant sur votre propre terminal, utiliser `docker compose -f jenkins/compose.yaml exec controller cat /var/jenkins_home/secrets/initialAdminPassword`. Garder la valeur hors des captures.
2. Les extensions requises sont intégrées à l’image du contrôleur. Créer le compte administrateur, puis définir le nombre d’exécuteurs du nœud intégré à zéro dans **Manage Jenkins → Nodes → Built-In Node**.
3. Créer un agent permanent **projectflow-linux** avec un exécuteur, la racine distante `/home/jenkins/agent`, le label `projectflow-linux` et le mode **Launch agent by connecting it to the controller**. Réserver l’agent aux tâches correspondant à son label.
4. Copier `jenkins/agent.env.example` vers `jenkins/agent.env` et renseigner `JENKINS_AGENT_SECRET` avec le secret affiché sur la page du nœud. Sous Linux, renseigner `DOCKER_SOCKET_GID` avec le résultat de `stat -c %g /var/run/docker.sock`. Sous Docker Desktop, vérifier la valeur depuis une machine virtuelle Linux ou avec `docker run --rm -v /var/run/docker.sock:/socket alpine stat -c %g /socket`. La valeur par défaut est 0.
5. Démarrer l’agent via WebSocket et vérifier son état dans **Nodes**.

```bash
docker compose --env-file jenkins/agent.env -f jenkins/compose.yaml --profile agent up -d --build
```

Sur l’instance locale de validation, le nœud `projectflow-linux` est déjà enregistré et connecté. Pour recréer son conteneur, récupérer son secret depuis la page de ce nœud et le placer dans `jenkins/agent.env`.

Le socket Docker donne à l’agent des privilèges élevés sur la machine. Réserver cet agent et le job à des branches de confiance. Le contrôleur écoute sur la boucle locale et le socket est monté uniquement dans l’agent, exécuté avec l’utilisateur `jenkins` et le groupe du socket. Aucune exposition TCP du démon Docker ni modification globale de ses permissions n’est nécessaire.

## Dépôt, secrets et déclenchement

| Identifiant Jenkins | Type | Contenu |
| --- | --- | --- |
| `dockerhub-credentials` | Username with password | Identifiant Docker Hub et jeton d’accès autorisé en lecture et écriture sur les trois dépôts |
| `github-credentials` | Username with password | Identifiant GitHub et jeton à portée de lecture du dépôt privé via HTTPS, si nécessaire |
| `projectflow-db-env` | Secret file | Fichier dotenv contenant `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` et `MYSQL_ROOT_PASSWORD` |

Créer les dépôts Docker Hub `projectflow-frontend`, `projectflow-backend` et `projectflow-verifier` dans le namespace choisi. Pour MySQL, partir du format de `.env.example` et utiliser des valeurs propres au déploiement. Les valeurs doivent rester cohérentes au fil des déploiements. Modifier le secret Jenkins seul ne change pas les comptes d’un MySQL déjà initialisé.

Dans **Manage Jenkins → System → Global properties → Environment variables**, définir `PROJECTFLOW_DOCKERHUB_NAMESPACE` avec le namespace à utiliser pour les builds automatiques. Dans un job **Pipeline**, choisir **Pipeline script from SCM**, **Git**, l’URL GitHub du dépôt, les identifiants GitHub si requis, la branche de confiance et le chemin `Jenkinsfile`. Le premier lancement enregistre le déclencheur de polling et les paramètres du job. Pour un lancement manuel, **Build with Parameters** permet d’ajuster `DOCKERHUB_NAMESPACE_OVERRIDE`, `PROJECTFLOW_PORT` et `PROJECTFLOW_PUBLIC_URL`. Un job unique, avec exécution concurrente désactivée, pilote le projet Compose `projectflow-release`.

Le polling SCM vérifie la branche toutes les cinq minutes environ. Si Jenkins est accessible depuis GitHub via une URL HTTPS sécurisée, activer **GitHub hook trigger for GITScm polling** et configurer un webhook GitHub pour les événements **push** vers `https://<jenkins>/github-webhook/`. Vérifier la livraison du webhook dans GitHub. Une instance locale peut utiliser le polling ou **Build Now**. [Documentation Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/) · [Extension GitHub](https://plugins.jenkins.io/github/).

## Étapes du pipeline

```mermaid
flowchart TD
  C[Checkout GitHub] --> I[npm ci et environnement Python]
  I --> T[Lint, types et tests en parallèle]
  T --> B[Build React et Express]
  B --> D[Build des trois images]
  D --> P[Push Docker Hub]
  P --> R[Pull des tags exacts]
  R --> U[Compose up avec vérification de santé]
  U --> V[Smoke tests]
  V --> A[Rapports et preuves Jenkins]
```

| Étape | Contrôle ou résultat |
| --- | --- |
| Checkout | Branche, SHA et numéro de build issus du SCM Jenkins |
| Install Dependencies | `npm ci` pour les deux lockfiles et `venv` pour Flask/Pytest |
| Quality Checks and Tests | Lint et types React/Express, rapports JUnit Vitest et Pytest, rapports de couverture. Un échec bloque le déploiement |
| Build Applications | Présence de `frontend/dist/index.html` et `backend/dist/server.js` |
| Build Docker Images | Frontend, backend et vérificateur étiquetés `<SHA>-<build>` |
| Push to Docker Hub | Connexion avec jeton, publication ciblée et déconnexion |
| Pull Published Images | Requête explicite des tags publiés et archivage des digests retournés par Docker |
| Deploy | Déploiement des images locales issues du pull, attente des services, rechargement de Nginx après mise à jour de l’adresse backend |
| Automated Deployment Verification | Requête SQL de santé, Flask `/health` et `/api/verify`, Nginx, Express et lecture de la liste des projets |

Jenkins publie les résultats JUnit et archive `reports/` et les dossiers de couverture. Consulter **Console Output** et **Artifacts** pour localiser l’étape en échec. Le nettoyage retire les fichiers du workspace Jenkins et la configuration Docker temporaire.

## Tests et déploiement manuel

Exécuter Pytest depuis le répertoire `verification-service` avec Python 3.12 ou une version compatible.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
.venv/bin/python -m pytest --junitxml=../reports/verifier.xml --cov=app --cov=services --cov-report=xml:../reports/verifier-coverage.xml
```

Sous PowerShell, remplacer `.venv/bin/python` par `.venv/Scripts/python.exe`. Pour créer les trois images manuellement depuis la racine, à partir de SHA et numéro de build choisis :

```bash
export DOCKERHUB_NAMESPACE=mon-organisation
export IMAGE_TAG=sha-complet-42
docker build -t "$DOCKERHUB_NAMESPACE/projectflow-frontend:$IMAGE_TAG" frontend
docker build -t "$DOCKERHUB_NAMESPACE/projectflow-backend:$IMAGE_TAG" backend
docker build -f verification-service/Dockerfile -t "$DOCKERHUB_NAMESPACE/projectflow-verifier:$IMAGE_TAG" .
```

Sur une branche et avec un compte autorisés, injecter `HUB_USER` et `HUB_TOKEN` depuis un gestionnaire de secrets. Le pipeline le fait via Jenkins. Depuis la racine, Git Bash, WSL ou un shell Linux peuvent exécuter :

```bash
mkdir -p reports
REGISTRY_ACTION=push bash scripts/docker-hub.sh
REGISTRY_ACTION=pull bash scripts/docker-hub.sh
export DB_ENV_FILE=.env.release
IMAGES_ALREADY_PULLED=1 bash scripts/deploy.sh
bash scripts/verify-deployment.sh
```

Créer `.env.release` à partir de `.env.example` et fournir les valeurs propres à MySQL. Pour un dépôt privé, lancer le pull avec l’identité autorisée lors du déploiement, ou réutiliser le pull précédent avec `IMAGES_ALREADY_PULLED=1`. Le vérificateur est interne et ses URL amont sont fixées par `PROJECTFLOW_FRONTEND_URL` et `PROJECTFLOW_BACKEND_URL`. `/api/status` et `/api/verify` renvoient 200 pour une pile prête et 503 avec les composants indisponibles autrement. Le smoke test réessaie chaque requête dans une limite fixée et échoue si un contrôle obligatoire reste en erreur.

Pour vérifier le navigateur depuis la machine hôte, aller dans `tests/e2e`, installer les dépendances et Chromium, puis exécuter `E2E_BASE_URL=http://localhost:8082 npx playwright test` sur la base de démonstration. Les tests navigateur créent des données temporaires.

## Persistance et rollback

Le nom du projet Compose est stable et détermine le volume MySQL par défaut, `projectflow-release_mysql-data`. Le script copie le SQL embarqué dans l’image du vérificateur vers un volume d’initialisation, ce qui fonctionne aussi quand l’agent et le démon ont des systèmes de fichiers distincts. MySQL applique le SQL sur un répertoire de données vierge. Les déploiements ultérieurs gardent le volume et ses enregistrements.

Pour migrer un volume existant sur le même moteur Docker, faire une sauvegarde, arrêter l’ancien conteneur MySQL, puis définir `PROJECTFLOW_MYSQL_VOLUME` avec le nom exact du volume et configurer les mêmes identifiants et la même base. Attacher ce volume à une seule instance MySQL à la fois. La pile de démonstration indépendante peut continuer à utiliser son propre volume.

Identifier dans les artefacts le dernier tag vérifié, puis utiliser les mêmes paramètres de projet et de base :

```bash
bash scripts/deploy.sh <tag-publie-precedent>
```

Le script récupère de nouveau les images du tag demandé, conserve les données et rejoue les contrôles. Pour des dépôts privés, authentifier au préalable le client Docker utilisé pour ce rollback. Un rollback d’images ne restaure pas un schéma modifié par une migration. Les scripts de déploiement ne réinitialisent jamais le volume.

## Preuves

Voir le [dossier des preuves](evidence/README.md) et la [matrice de traçabilité](ACADEMIC_REQUIREMENTS.md).
