# TaskFlow — Task Manager (React + Node.js + MySQL)

Application web de gestion de tâches : ajouter, consulter, marquer « à faire / terminée » et supprimer. Interface en français, API REST et stockage MySQL.

## Prérequis (sans Docker)

- Node.js 18 ou supérieur (LTS recommandé)
- MySQL Server 8+ installé et démarré
- npm (fourni avec Node.js)

## 1. Préparer la base MySQL

Ouvrez MySQL Workbench ou un terminal MySQL et exécutez le contenu de `backend/sql/init.sql`.

Exemple en terminal :

```bash
mysql -u root -p < backend/sql/init.sql
```

Si votre compte MySQL n'a pas de mot de passe, retirez `-p`.

## 2. Configurer la connexion

Copiez `backend/.env.example` vers `backend/.env`, puis renseignez les identifiants MySQL :

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=task_manager
```

Pour le lancement local, gardez `DB_HOST=localhost`. Ne partagez jamais le fichier `.env`.

## 3. Installer et lancer

À la racine du projet :

```bash
npm install
npm run dev
```

- Interface React : http://localhost:5173
- API Node.js : http://localhost:5000
- Vérification API + MySQL : http://localhost:5000/api/health

Arrêtez le serveur avec `Ctrl + C`.

## 4. Vérifier le fonctionnement

Ouvrez l'interface, ajoutez une tâche, cochez-la pour la terminer, puis supprimez-la. Actualisez la page : les tâches restent enregistrées dans MySQL.

La route `/api/health` doit renvoyer un résultat semblable à :

```json
{"status":"ok","database":"connected","message":"API accessible"}
```

## 5. Mise en ligne sur Internet

Le projet est prêt pour un hébergement Node.js avec une base MySQL accessible depuis Internet (par exemple un hébergeur Node.js et un service MySQL managé). Aucun Docker n'est nécessaire.

1. Créez une base MySQL chez un hébergeur et exécutez `backend/sql/init.sql` dessus.
2. Déployez le dépôt du projet sur un hébergeur Node.js.
3. Configurez les variables d'environnement du service backend : `NODE_ENV=production`, `PORT` (fourni par l'hébergeur), `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
4. Commande de build : `npm install && npm run build`
5. Commande de démarrage : `npm start`
6. Vérifiez `https://VOTRE-DOMAINE/api/health`. Le résultat doit indiquer `status: ok` et `database: connected`.

En production, Express sert automatiquement le build React et l'API sous le même domaine. Configurez le service pour exécuter les commandes à la racine du projet. Autorisez les connexions réseau du serveur applicatif vers votre base MySQL, et limitez l'accès MySQL aux adresses nécessaires.

**Important :** le ZIP contient le code et les instructions, mais ne peut pas publier l'application à votre place. La mise en ligne réelle nécessite vos comptes d'hébergement, une base MySQL distante et leurs identifiants. Une fois déployée, l'URL HTTPS permettra de confirmer l'accessibilité depuis Internet.

## Structure

```text
task-manager-react-node-mysql/
├── backend/
│   ├── src/          # API Express + connexion MySQL
│   ├── sql/          # Création de la base et de la table
│   └── .env.example
├── frontend/
│   ├── src/          # Interface React
│   └── .env.example
├── package.json
└── README.md
```

## API

| Méthode | Route | Action |
|---|---|---|
| GET | `/api/tasks` | Lister les tâches |
| POST | `/api/tasks` | Ajouter une tâche |
| PATCH | `/api/tasks/:id/status` | Modifier le statut (`todo` ou `done`) |
| DELETE | `/api/tasks/:id` | Supprimer une tâche |
| GET | `/api/health` | Vérifier l'API et MySQL |
