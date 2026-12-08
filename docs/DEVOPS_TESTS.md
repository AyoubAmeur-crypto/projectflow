# Vérifications du 8 décembre 2026

| Commande exécutée | Résultat observé |
| --- | --- |
| `docker compose config --services` | `db`, `backend`, `frontend` |
| `docker compose config --quiet` | Code de sortie 0 |
| `docker compose ps` | Trois services `healthy`. Seul `frontend` publie `8080:80` |
| `docker compose logs --tail=12` | MySQL 8.0.46 prêt, connexion du backend au premier essai |
| `docker compose exec -T backend node -e "fetch('http://localhost:5000/api/health').then(async r=>{console.log(r.status,await r.text());if(!r.ok)process.exitCode=1})"` | HTTP 200, `database: connected` |
| `curl.exe -fsS http://localhost:8080/api/health` | `status: ok`, `database: connected` via Nginx |
| `docker network ls` et `docker network inspect projet2_default` | Réseau bridge `projet2_default` avec les trois conteneurs |
| `docker volume ls` et `docker volume inspect projet2_mysql-data` | Volume `projet2_mysql-data`, pilote `local` |
| `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, `npm.cmd test` dans chaque projet | Commandes réussies. Backend 23 tests, frontend 2 tests. Vite signale un bundle JS de 699,39 kB |
| `node node_modules/playwright/cli.js test` dans `tests/e2e` | 3 tests Chromium réussis en 9,4 s |

Playwright vérifie le chargement des images, le tableau et le contrôle de navigation mobile, la création et la modification d’une tâche, le glisser-déposer, le changement de colonne par menu, la conservation des changements après rechargement, les commentaires, la recherche, le filtre Today, la suppression de tâche, ainsi que la création et la suppression de projet.

La comparaison de la [capture ordinateur](screenshots/app-desktop.png) avec la [référence Figma](screenshots/figma-reference.png) retrouve les trois colonnes, les proportions des cartes et leurs illustrations. L’application occupe le navigateur, affiche les compteurs issus de MySQL et présente Research au repos. La [capture mobile](screenshots/app-mobile.png) montre le défilement horizontal du tableau. L’espacement vertical au-dessus des colonnes et le cadrage de l’image Mobile App Design diffèrent de la référence.

Les scénarios de recréation des conteneurs et de réinitialisation du volume restent à exécuter sur une pile jetable. Les tests backend utilisent des doubles de test. La pile réelle a été vérifiée via les scénarios navigateur.
