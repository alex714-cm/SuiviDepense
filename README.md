# SuiviDepense - Suivi des Dépenses Personnelles

**Projet réalisé par l'étudiant : Alae Sassi**

Ce projet est une application web de suivi des dépenses personnelles, comprenant un backend robuste développé en **Spring Boot (Java)** et un frontend dynamique moderne développé avec **React (Vite)**.

---

## Architecture du Projet

Le projet est divisé en deux parties principales :
*   **`backend/`** : API REST développée en Java 17 avec Spring Boot, Spring Security (JWT), Spring Data JPA et une base de données Oracle.
*   **`frontend/`** : Interface utilisateur développée avec React, Vite, Bootstrap et Recharts pour les graphiques interactifs.

---

## Prérequis

Avant de lancer le projet, assurez-vous d'avoir installé les outils suivants sur votre machine :

1.  **Java JDK 17** ou supérieur.
2.  **Apache Maven 3.8+** (ou utilisez le wrapper Maven s'il est configuré).
3.  **Node.js (v18.0.0+)** et **npm**.
4.  **Base de données Oracle** (Oracle XE par exemple) configurée et en cours d'exécution.

---

##  Étape 1 : Configuration et Lancement du Backend

### 1. Configuration de la base de données
Par défaut, le fichier `backend/src/main/resources/application.properties` est configuré comme suit :

```properties
spring.datasource.url=jdbc:oracle:thin:@localhost:1521:xe
spring.datasource.username=${DB_USERNAME:}
spring.datasource.password=${DB_PASSWORD:}
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver
spring.jpa.hibernate.ddl-auto=update
```

*   Assurez-vous que votre base de données Oracle locale possède un utilisateur `depenses` avec le mot de passe `sys` (ou modifiez les valeurs dans le fichier `application.properties` selon votre configuration).
*   L'utilisateur doit disposer des privilèges suffisants (`CONNECT`, `RESOURCE`, `CREATE VIEW`, etc.).
*   La propriété `hibernate.ddl-auto=update` créera et mettra à jour automatiquement les tables nécessaires au premier démarrage.

### 2. Démarrage de l'API Spring Boot
Ouvrez un terminal dans le dossier `backend` et exécutez la commande suivante pour compiler et lancer l'application :

```bash
cd backend
mvn spring-boot:run
```

Le serveur backend démarrera sur le port **`8080`**. L'API sera accessible via `http://localhost:8080`.

---

##  Étape 2 : Configuration et Lancement du Frontend

### 1. Installation des dépendances
Ouvrez un nouveau terminal dans le dossier `frontend` et installez les packages Node nécessaires :

```bash
cd frontend
npm install
```

### 2. Démarrage du serveur de développement React (Vite)
Lancez l'application en mode développement :

```bash
npm run dev
```

Une fois démarré, le terminal affichera l'URL locale, généralement :
*   **`http://localhost:5173`** (ou un autre port libre détecté par Vite).

---

## Fonctionnalités Clés
*   **Sécurité & Authentification** : Système d'inscription et de connexion sécurisé via JWT (JSON Web Tokens) et cryptage des mots de passe.
*   **Tableau de bord interactif** : Visualisation des revenus et des dépenses à l'aide de graphiques de la bibliothèque Recharts.
*   **Gestion des transactions** : Ajout, modification, suppression et tri chronologique des dépenses et des revenus.
*   **Profil Utilisateur** : Personnalisation de l'avatar et du profil, persistant dans la base de données Oracle.
*   **Génération de rapports** : Exportation des données financières sous format PDF (OpenPDF).
*   **Interface Admin** : Suivi des statistiques d'utilisation globale et statut des utilisateurs (en ligne/hors ligne).
