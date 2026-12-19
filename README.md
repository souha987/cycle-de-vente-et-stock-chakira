# Cycle de Vente et Stock — Chakira Câbles

[![Chakira CI](https://github.com/souha987/cycle-de-vente-et-stock-chakira/actions/workflows/ci.yml/badge.svg)](https://github.com/souha987/cycle-de-vente-et-stock-chakira/actions/workflows/ci.yml)

Plateforme web industrielle complète (Angular 17 + Node.js/Express + MySQL) permettant de piloter l'ensemble du **cycle commercial, de la production atelier et de la gestion de stock** pour **Chakira Câbles**.

## Démonstration Vidéo

https://github.com/user-attachments/assets/c8e19ee4-9234-48c1-a342-ded3be5b040c

*(Vidéo de démonstration complète dans [`docs/demo.mp4`](docs/demo.mp4) : parcours Administrateur, Client, Commercial et Production)*

---

## Fonctionnalités Principales

### Espace Administrateur (`admin@chakira.tn`)
- **Tableau de bord analytique** : KPIs en temps réel (stock total/disponible, chiffre d'affaires en TND, commandes en production, alertes stock bas), graphique **Stock par Catégorie** et **Production Mensuelle**.
- **Gestion du Stock & Catalogue** : Ajout/édition de références câbles, ajustement rapide des quantités, seuils d'alerte stock bas (≤ 120 m).
- **Gestion des Utilisateurs & Rôles** : Création, modification et activation/désactivation des comptes (`ADMIN`, `COMMERCIAL`, `PRODUCTION`, `CLIENT`).
- **Rapports & Paramètres** : Génération de rapports instantanés depuis les données de production et configuration de l'entreprise (devise `TND`, fuseau horaire, adresse).

### Espace Commercial (`commercial@chakira.tn`)
- **Traitement des Demandes Clients** : Consultation, filtrage par statut et conversion directe en devis pré-rempli.
- **Création & Suivi des Devis** : Devis multi-lignes avec sélection des câbles du catalogue, calcul automatique du total HT en TND, validation et transformation en commande.

### Espace Production (`production@chakira.tn`)
- **Suivi de Fabrication Atelier** : Barres de progression ligne par ligne (`mètres produits / commandés`), incrémentation rapide (`+100 m`, `100%`), mise à jour des statuts (`en attente`, `en production`, `confirmée`, `livrée`).
- **Synchronisation Stock** : Réservation automatique du stock à la création de commande et déduction réelle à la livraison.

### Espace Client (`client@chakira.tn`)
- **Catalogue Câbles** : Consultation des références, caractéristiques techniques, prix unitaires et disponibilités.
- **Cycle Commande** : Soumission de demandes avec assistant catalogue, acceptation/refus de devis en 1 clic et suivi temps réel de l'avancement de fabrication.

---

## Stack Technique

| Couche | Technologies |
| :--- | :--- |
| **Frontend** | Angular 17 (Standalone Components), TypeScript, CSS3 |
| **Backend** | Node.js, Express 4, mysql2, bcryptjs, dotenv, cors |
| **Base de données** | MySQL (`chakira_db`) |

---

## Lancement du Projet

### 1. Base de données MySQL
Assurez-vous que MySQL est démarré avec la base `chakira_db` et configurez `backend/.env` :
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=chakira_db
PORT=3000
```

### 2. Backend API
```bash
cd backend
npm install
npm start
```
L'API démarre sur `http://localhost:3000`.

### 3. Frontend Angular
```bash
cd frontend
npm install
npm start
```
L'application est accessible sur `http://localhost:4200`.

---

## Comptes de Démonstration

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Administrateur** | `admin@chakira.tn` | `admin123` |
| **Commercial** | `commercial@chakira.tn` | `commercial123` |
| **Production** | `production@chakira.tn` | `production123` |
| **Client (STEG)** | `client@chakira.tn` | `client123` |
