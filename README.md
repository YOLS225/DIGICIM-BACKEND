# Digi-CIM Backend

API REST backend pour une plateforme de paiement digital, construite avec NestJS, Prisma et PostgreSQL.

---

## Sommaire

- [Apercu](#apercu)
- [Etat des fonctionnalites](#etat-des-fonctionnalites)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Modeles de donnees](#modeles-de-donnees)
- [Endpoints API](#endpoints-api)
- [Authentification](#authentification)
- [Installation et demarrage](#installation-et-demarrage)
- [Variables d'environnement](#variables-denvironnement)
- [Scripts disponibles](#scripts-disponibles)
- [Docker](#docker)
- [Tests](#tests)
- [Documentation Swagger](#documentation-swagger)

---

## Etat des fonctionnalites

### Fonctionnalites implementees

| Module          | Fonctionnalite                                        | Statut |
|-----------------|-------------------------------------------------------|--------|
| **Auth**        | Login par code PIN + generation de token JWT          | OK     |
| **Auth**        | Guard JWT pour proteger les endpoints                 | OK     |
| **Auth**        | Decorateur `@CurrentUser()` pour recuperer l'utilisateur connecte | OK |
| **User**        | Creation d'un utilisateur                             | OK     |
| **User**        | Validation d'unicite email / numero de telephone      | OK     |
| **User**        | Listage de tous les utilisateurs                      | OK     |
| **User**        | Recherche d'un utilisateur par ID                     | OK     |
| **User**        | Mise a jour d'un utilisateur                          | OK     |
| **User**        | Desactivation d'un utilisateur (soft delete)          | OK     |
| **Transaction** | Creation d'une transaction (recharge ou paiement)     | OK     |
| **Transaction** | Listage de toutes les transactions                    | OK     |
| **Transaction** | Recherche d'une transaction par ID                    | OK     |
| **OTP**         | Generation d'un code OTP a 6 chiffres (expiration 3 min) | OK  |
| **OTP**         | Verification d'un code OTP                            | OK     |
| **OTP**         | Validation que le numero de telephone existe en base  | OK     |
| **BDD**         | Schema Prisma complet (User, Transaction, OTP, Product, Order, CartItem) | OK |
| **Swagger**     | Documentation interactive auto-generee                | OK     |

### Fonctionnalites non implementees

| Module          | Fonctionnalite                                         | Statut     |
|-----------------|--------------------------------------------------------|------------|
| **Order**       | Creation d'une commande                                | A faire    |
| **Order**       | Listage des commandes                                  | A faire    |
| **Order**       | Recherche d'une commande par ID                        | A faire    |
| **Order**       | Mise a jour du statut d'une commande                   | A faire    |
| **Order**       | Suppression d'une commande                             | A faire    |
| **CartItem**    | Gestion des articles dans le panier                    | A faire    |
| **Product**     | CRUD produits (aucun endpoint expose)                  | A faire    |
| **Transaction** | Mise a jour automatique du solde utilisateur lors d'une transaction | A faire |
| **Auth**        | Hashage du code PIN (stockage en clair actuellement)   | A faire    |
| **OTP**         | Envoi reel du code par SMS (generation uniquement)     | A faire    |
| **User**        | Suppression definitive d'un utilisateur (hard delete)  | A faire    |

---

## Apercu



Digi-CIM est un backend API qui gere :

- La creation et gestion des utilisateurs avec un portefeuille (balance)
- L'authentification par code PIN et tokens JWT
- La verification d'identite par OTP (code a usage unique via numero de telephone)
- Le suivi des transactions financieres (recharges et paiements)
- Une base pour la gestion de commandes e-commerce (en cours)

---

## Stack technique

| Composant        | Technologie             |
|------------------|-------------------------|
| Framework        | NestJS 11               |
| Langage          | TypeScript 5.7          |
| Base de donnees  | PostgreSQL 16.2         |
| ORM              | Prisma 6.6              |
| Authentification | JWT (jsonwebtoken 9.0)  |
| Documentation    | Swagger / OpenAPI       |
| Tests            | Jest 29.7               |
| Conteneurisation | Docker / Docker Compose |

---

## Architecture

Le projet suit une architecture en couches avec separation claire des responsabilites :

```
src/
├── main.ts                    # Point d'entree, configuration Swagger
├── app.module.ts              # Module racine
│
├── business_logic/            # Logique metier (services)
│   ├── auth/                  # Authentification (login PIN + JWT)
│   ├── user/                  # Gestion des utilisateurs
│   ├── transaction/           # Transactions financieres
│   ├── otp/                   # Codes OTP (verification telephone)
│   └── order/                 # Commandes (en cours d'implementation)
│
├── rest/                      # Couche HTTP (controllers)
│   ├── auth/
│   ├── user/
│   ├── transaction/
│   ├── otp/
│   └── order/
│
├── prisma/                    # Module et service Prisma (acces BDD)
├── guards/                    # Guards NestJS (jwt-auth.guard)
├── decorators/                # Decorateurs custom (@CurrentUser)
├── tools/                     # Utilitaires (JWT, DTO generiques)
└── types/                     # Types TypeScript partages
```

**Principe :** `business_logic/` contient la logique applicative (services), `rest/` contient uniquement les controllers HTTP qui deleguent aux services.

---

## Modeles de donnees

### User

| Champ       | Type     | Description                        |
|-------------|----------|------------------------------------|
| id          | UUID     | Identifiant unique                 |
| firstName   | String?  | Prenom                             |
| lastName    | String?  | Nom de famille                     |
| email       | String?  | Email (unique)                     |
| phoneNumber | String?  | Numero de telephone (unique)       |
| pinCode     | String?  | Code PIN pour l'authentification   |
| balance     | Float    | Solde du portefeuille (defaut : 0) |
| status      | Status   | Statut du compte (active/inactive) |
| createdAt   | DateTime | Date de creation                   |

### Transaction

| Champ           | Type            | Description                     |
|-----------------|-----------------|---------------------------------|
| id              | UUID            | Identifiant unique              |
| amount          | Float           | Montant de la transaction       |
| date            | DateTime        | Date de la transaction          |
| transactionType | TransactionType | Type : `recharge` ou `paiement` |
| status          | Status          | Statut de la transaction        |
| userId          | UUID            | Reference vers l'utilisateur    |

### OTP

| Champ       | Type     | Description                          |
|-------------|----------|--------------------------------------|
| id          | UUID     | Identifiant unique                   |
| phoneNumber | String   | Numero de telephone cible            |
| code        | String   | Code a 6 chiffres                    |
| expiresAt   | DateTime | Expiration (3 minutes apres creation)|

### Product

| Champ       | Type     | Description             |
|-------------|----------|-------------------------|
| id          | UUID     | Identifiant unique      |
| name        | String   | Nom du produit          |
| description | String?  | Description optionnelle |
| price       | Float    | Prix                    |
| status      | Status   | Statut (active/inactive)|
| createdAt   | DateTime | Date de creation        |

### Order

| Champ       | Type     | Description                    |
|-------------|----------|--------------------------------|
| id          | UUID     | Identifiant unique             |
| userId      | UUID     | Reference vers l'utilisateur   |
| totalAmount | Float    | Montant total                  |
| status      | Status   | Statut de la commande          |
| createdAt   | DateTime | Date de creation               |

### CartItem

| Champ     | Type | Description               |
|-----------|------|---------------------------|
| id        | UUID | Identifiant unique        |
| quantity  | Int  | Quantite du produit       |
| productId | UUID | Reference vers le produit |
| orderId   | UUID | Reference vers la commande|

### Enumerations

```prisma
enum Status {
  pending
  confirmed
  delivered
  canceled
  active
  inactive
}

enum TransactionType {
  recharge
  paiement
}
```

---

## Endpoints API

### Authentification

| Methode | Route       | Description       | Auth requise |
|---------|-------------|-------------------|--------------|
| POST    | /auth/login | Connexion via PIN | Non          |

**Body `POST /auth/login` :**
```json
{
  "phoneNumber": "+225XXXXXXXXXX",
  "pinCode": "1234"
}
```

**Reponse :**
```json
{
  "data": {
    "user": { "id": "...", "phoneNumber": "...", "balance": 0 },
    "access_token": "eyJ..."
  },
  "success": true
}
```

---

### Utilisateurs

| Methode | Route             | Description                  | Auth requise |
|---------|-------------------|------------------------------|--------------|
| POST    | /users            | Creer un utilisateur         | Non          |
| GET     | /users            | Lister tous les utilisateurs | Oui (JWT)    |
| GET     | /users/:id        | Obtenir un utilisateur       | Oui (JWT)    |
| PATCH   | /users/:id        | Mettre a jour un utilisateur | Oui (JWT)    |
| PATCH   | /users/delete/:id | Desactiver un utilisateur    | Oui (JWT)    |

**Body `POST /users` :**
```json
{
  "firstName": "Jean",
  "lastName": "Dupont",
  "email": "jean.dupont@example.com",
  "phoneNumber": "+225XXXXXXXXXX",
  "pinCode": "1234",
  "balance": 0
}
```

---

### Transactions

| Methode | Route             | Description                    | Auth requise |
|---------|-------------------|--------------------------------|--------------|
| POST    | /transactions     | Creer une transaction          | Non          |
| GET     | /transactions     | Lister toutes les transactions | Non          |
| GET     | /transactions/:id | Obtenir une transaction        | Non          |

**Body `POST /transactions` :**
```json
{
  "amount": 5000,
  "transactionType": "recharge",
  "userId": "uuid-de-l-utilisateur"
}
```

---

### OTP

| Methode | Route                          | Description          | Auth requise |
|---------|--------------------------------|----------------------|--------------|
| POST    | /otp                           | Envoyer un code OTP  | Non          |
| GET     | /otp/verify/:phoneNumber/:code | Verifier un code OTP | Non          |

**Body `POST /otp` :**
```json
{
  "phoneNumber": "+225XXXXXXXXXX"
}
```

> Le code OTP expire apres **3 minutes**.

---

### Commandes

> Module en cours d'implementation — endpoints non encore actives.

---

## Authentification

### 1. Login par PIN

L'utilisateur s'authentifie avec son `phoneNumber` et son `pinCode`. En cas de succes, un token JWT est retourne.

### 2. JWT Bearer Token

Pour les endpoints proteges, le token doit etre envoye dans le header HTTP :

```
Authorization: Bearer <access_token>
```

Le payload du token contient :
```json
{
  "sub": "user-uuid",
  "phoneNumber": "+225XXXXXXXXXX",
  "iat": 1234567890,
  "exp": 1234571490
}
```

Duree de validite configurable via `JWT_EXPIRES_IN` (defaut : 3 600 000 ms = 1 heure).

### 3. OTP

Verification de numero de telephone par code a 6 chiffres avec expiration automatique a 3 minutes.

---

## Installation et demarrage

### Prerequis

- Node.js >= 18
- Docker et Docker Compose
- npm

### 1. Cloner le depot

```bash
git clone <url-du-repo>
cd digi-cim
```

### 2. Installer les dependances

```bash
npm install
```

### 3. Configurer les variables d'environnement

```bash
cp .env.example .env
# Editer .env avec vos valeurs
```

### 4. Demarrer la base de donnees

```bash
make up
```

### 5. Appliquer les migrations Prisma

```bash
npx prisma migrate dev
```

### 6. Demarrer le serveur

```bash
npm run dev
```

Le serveur demarre sur `http://localhost:9003`.
La documentation Swagger est disponible sur `http://localhost:9003/api`.

---

## Variables d'environnement

| Variable         | Description                       | Exemple                                                                |
|------------------|-----------------------------------|------------------------------------------------------------------------|
| `DATABASE_URL`   | URL de connexion PostgreSQL       | `postgresql://postgres:postgres@localhost:5468/postgres?schema=public` |
| `PORT`           | Port d'ecoute du serveur          | `9003`                                                                 |
| `JWT_SECRET`     | Cle secrete pour signer les JWT   | `ma_cle_secrete_complexe`                                              |
| `JWT_EXPIRES_IN` | Duree de validite des JWT (ms)    | `3600000`                                                              |

---

## Scripts disponibles

| Commande               | Description                                 |
|------------------------|---------------------------------------------|
| `npm run dev`          | Demarrage en mode developpement (nodemon)   |
| `npm run build`        | Compilation TypeScript pour la production   |
| `npm run start`        | Demarrage en mode production                |
| `npm run start:prod`   | Execution du build compile                  |
| `npm run start:debug`  | Demarrage en mode debug avec hot-reload     |
| `npm run test`         | Execution des tests unitaires               |
| `npm run test:watch`   | Tests en mode watch                         |
| `npm run test:cov`     | Tests avec rapport de couverture            |
| `npm run test:e2e`     | Tests end-to-end                            |
| `npm run lint`         | Analyse et correction du code (ESLint)      |
| `npm run format`       | Formatage du code (Prettier)                |

---

## Docker

### Commandes Makefile

```bash
make up      # Demarre les conteneurs PostgreSQL
make down    # Arrete et supprime les conteneurs + volume
make reset   # Reinitialise completement (down + up)
```

### Configuration PostgreSQL

| Parametre | Valeur    |
|-----------|-----------|
| Host      | localhost |
| Port      | 5468      |
| Database  | postgres  |
| User      | postgres  |
| Password  | postgres  |

---

## Tests

Le projet utilise **Jest** avec `ts-jest` pour la transpilation TypeScript.

```bash
# Tests unitaires
npm run test

# Tests avec watch
npm run test:watch

# Rapport de couverture
npm run test:cov

# Tests E2E
npm run test:e2e
```

Les fichiers de tests sont colocalises avec les fichiers sources (`*.spec.ts`).

---

## Documentation Swagger

Une documentation interactive est generee automatiquement au demarrage.

**URL :** `http://localhost:9003/api`

La documentation inclut tous les endpoints avec leurs schemas de requetes/reponses et un formulaire d'authentification Bearer token pour tester les routes protegees.

Pour utiliser un endpoint protege depuis Swagger :
1. Appeler `POST /auth/login` pour obtenir un `access_token`
2. Cliquer sur **Authorize** en haut de la page
3. Saisir `Bearer <access_token>`
4. Les requetes suivantes incluront automatiquement le token