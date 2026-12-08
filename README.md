# 💰 CAPITALIS – Gestion Budgétaire Personnelle

## 1. Présentation du projet

**CAPITALIS** est une application web de gestion budgétaire personnelle qui permet à l'utilisateur de gérer ses revenus et ses dépenses, organiser ses transactions et suivre son budget mensuel.

L'objectif principal est d'aider l'utilisateur à mieux contrôler ses finances personnelles grâce à une interface simple et intuitive.

## 2. Fonctionnalités principales

- **Authentification :** inscription, connexion et déconnexion.
- **Gestion des catégories :** ajouter, modifier et supprimer des catégories de revenus et de dépenses.
- **Gestion des transactions :** enregistrer, modifier, supprimer et consulter les revenus et les dépenses.
- **Filtrage des transactions :** rechercher les transactions selon plusieurs critères.
- **Gestion des budgets :** définir une limite de dépenses par catégorie et par mois.
- **Tableau de bord :** afficher les revenus, les dépenses, le solde et le taux d'épargne.
- **Statistiques :** visualiser les données à travers des graphiques.
- **Notifications :** recevoir des alertes lorsque le budget approche de sa limite ou la dépasse.
- **Export PDF :** générer un rapport des opérations financières.

## 3. Technologies utilisées

### Frontend
- React.js
- JavaScript
- HTML / CSS
- Axios

### Backend
- PHP
- Laravel
- Laravel Sanctum
- API REST

### Base de données
- MySQL

### Outils
- Visual Studio Code
- Docker
- phpMyAdmin
- Git et GitHub

## 4. Architecture de l'application

L'application utilise une architecture client-serveur composée de trois parties principales :

- **Frontend (React) :** gère l'interface utilisateur.
- **Backend (Laravel) :** traite les requêtes et applique la logique métier.
- **Base de données (MySQL) :** assure le stockage des informations.

La communication entre le frontend et le backend se fait à travers une API REST en utilisant Axios et le format JSON.

## 5. Installation et exécution

### Prérequis
- Node.js et npm
- PHP
- Composer
- MySQL
- Docker (si utilisé pour la base de données)

### Backend

1. Accéder au dossier backend.
2. Installer les dépendances :

```bash
composer install
```

3. Configurer le fichier `.env` avec les informations de connexion à MySQL.
4. Générer la clé de l'application :

```bash
php artisan key:generate
```

5. Exécuter les migrations :

```bash
php artisan migrate
```

6. Lancer le serveur Laravel :

```bash
php artisan serve
```

### Frontend

1. Accéder au dossier frontend.
2. Installer les dépendances :

```bash
npm install
```

3. Lancer l'application :

```bash
npm start
```

## 6. Objectif pédagogique

Ce projet a été réalisé dans le cadre du module **Programmation Web Dynamique**. Il permet de mettre en pratique les concepts du développement web frontend et backend, la gestion d'une base de données relationnelle et la communication avec une API REST.

## 7. Auteur

Projet réalisé individuellement dans le cadre de la formation en Ingénierie Logicielle.

---

**CAPITALIS – Gérez votre budget, maîtrisez vos dépenses !**
