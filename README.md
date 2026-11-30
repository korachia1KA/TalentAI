# TalentAI

Plateforme intelligente de recrutement basée sur une architecture **microservices**, développée avec **Spring Boot, React, PostgreSQL et des services Python/ML**.

---

## Technologies

### Backend — Java / Spring Boot

- Java 17
- Spring Boot 3.3.6
- Spring Security
- JWT / BCrypt
- Spring Data JPA
- Spring Cloud Gateway
- Apache Kafka
- WebSocket
- Maven
- PostgreSQL avec extension `pgvector`

### Services Python / ML

- Python 3.10+
- FastAPI
- Uvicorn
- Scikit-learn
- Pandas
- NumPy
- Modèles de Machine Learning pour le screening, le matching, etc.

### Frontend

- React
- Vite
- Tailwind CSS
- Axios

### Infrastructure & Outils

- Docker / Docker Compose
- Git
- IntelliJ IDEA / VS Code
- Zookeeper
- Apache Kafka
- Ollama — LLM local pour les analyses avancées

---

## Structure du projet

```text
TalentAI
│
├── backend
│   ├── api-gateway
│   ├── identity-service
│   ├── offer-service
│   ├── application-service
│   ├── file-service
│   ├── ai-service
│   ├── notification-service
│   ├── messaging-service
│   ├── dashboard-service
│   └── ml-service
│
│
├── frontend
│   └── talentai-web
│
├── docker
│   └── init.sql
│
└── docker-compose.yml
```

### Description des principaux composants

| Composant | Description |
|---|---|
| `api-gateway` | Point d'entrée central de l'application |
| `identity-service` | Authentification, autorisation et gestion des utilisateurs |
| `offer-service` | Gestion des offres d'emploi |
| `application-service` | Gestion des candidatures |
| `file-service` | Gestion des fichiers et des CV |
| `ai-service` | Orchestration des analyses IA et du screening |
| `notification-service` | Gestion des notifications |
| `messaging-service` | Messagerie instantanée et WebSocket |
| `dashboard-service` | Dashboards et statistiques |
| `ml-service` | Pipeline Machine Learning avec FastAPI |

---

## Ports des services

| Service | Port | Description |
|---|---:|---|
| API Gateway | `8080` | Point d'entrée central |
| Identity Service | `8081` | Authentification & gestion des utilisateurs |
| Offer Service | `8082` | Gestion des offres d'emploi |
| Application Service | `8083` | Gestion des candidatures |
| File Service | `8084` | Gestion des fichiers & uploads |
| AI Service | `8085` | Analyse IA & screening |
| Dashboard Service | `8086` | Dashboards & statistiques |
| Notification Service | `8087` | Notifications |
| Messaging Service | `8089` | Messagerie & WebSocket |
| ML Service | `8001` | Pipeline ML avec FastAPI |
| React / Vite | `5173` | Application web frontend |
| PostgreSQL | `5432` | Base de données PostgreSQL |
| Zookeeper | `2181` | Coordination Kafka |
| Kafka Broker | `9092` | Message broker |
| Ollama | `11434` | LLM local |

---

# Installation

## 1. Cloner le projet

```bash
git clone <url-du-projet>
cd TalentAI
```

---

## 2. Démarrer l'infrastructure

Utilisez le fichier `docker-compose.yml` présent à la racine du projet ou dans le dossier `docker/`.

```bash
docker compose up -d
```

Vérifiez que les conteneurs sont actifs :

```bash
docker ps
```

---

## 3. Initialiser les bases de données PostgreSQL

Les bases de données sont automatiquement créées via le script `init.sql` lors du premier lancement de PostgreSQL.

Pour accéder à PostgreSQL :

```bash
docker exec -it talentai-postgres psql -U postgres
```

Afficher les bases de données :

```sql
\l
```

Les bases suivantes doivent exister :

```text
identity_db
offer_db
application_db
file_db
ai_db
notification_db
messaging_db
dashboard_db
```

Pour quitter PostgreSQL :

```sql
\q
```

---

## 4. Compiler le backend

Depuis la racine du projet :

```bash
cd backend
mvn clean install
```

Le résultat attendu est :

```text
BUILD SUCCESS
```

---

## 5. Installer les dépendances du ML Service

```bash
cd ml-service
pip install -r requirements.txt
```

Il est recommandé d'utiliser un environnement virtuel Python :

```bash
python -m venv .venv
```

Sous Windows :

```bash
.venv\Scripts\activate
```

Puis :

```bash
pip install -r requirements.txt
```

---

# Lancement des microservices

Chaque microservice Spring Boot peut être lancé indépendamment.

## API Gateway — 8080

```bash
cd backend/api-gateway
mvn spring-boot:run
```

---

## Identity Service — 8081

```bash
cd backend/identity-service
mvn spring-boot:run
```

---

## Offer Service — 8082

```bash
cd backend/offer-service
mvn spring-boot:run
```

---

## Application Service — 8083

```bash
cd backend/application-service
mvn spring-boot:run
```

---

## File Service — 8084

```bash
cd backend/file-service
mvn spring-boot:run
```

---

## AI Service — 8085

```bash
cd backend/ai-service
mvn spring-boot:run
```

---

## Dashboard Service — 8086

```bash
cd backend/dashboard-service
mvn spring-boot:run
```

---

## Notification Service — 8087

```bash
cd backend/notification-service
mvn spring-boot:run
```

---

## Messaging Service — 8089

```bash
cd backend/messaging-service
mvn spring-boot:run
```

---

## ML Service — 8001

```bash
cd ml-service
python main.py
```

Le service FastAPI est alors accessible sur :

```text
http://localhost:8001
```

Si FastAPI expose la documentation automatique, elle peut généralement être consultée sur :

```text
http://localhost:8001/docs
```

---

# Frontend

## Installation

```bash
cd frontend/talentai-web
npm install
```

## Lancement

```bash
npm run dev
```

Le frontend sera accessible sur :

```text
http://localhost:5173
```

---

# Vérification des services

Une fois les services démarrés, les principaux points d'accès sont :

| URL | Service |
|---|---|
| `http://localhost:8080` | API Gateway |
| `http://localhost:8081` | Identity Service |
| `http://localhost:8082` | Offer Service |
| `http://localhost:8083` | Application Service |
| `http://localhost:8084` | File Service |
| `http://localhost:8085` | AI Service |
| `http://localhost:8086` | Dashboard Service |
| `http://localhost:8087` | Notification Service |
| `http://localhost:8089` | Messaging Service |
| `http://localhost:8001` | ML Service |
| `http://localhost:5173` | Frontend React |

---

# Arrêter les services

## Microservices Spring Boot / Python

Dans chaque terminal :

```text
Ctrl + C
```

## Frontend

Dans le terminal exécutant Vite :

```text
Ctrl + C
```

## Infrastructure Docker

Pour arrêter les conteneurs :

```bash
docker compose down
```

Pour arrêter les conteneurs et supprimer également les volumes :

```bash
docker compose down -v
```

> **Attention :** `docker compose down -v` supprime les volumes associés au projet et peut entraîner la perte des données PostgreSQL locales.

---

# Vérification des ports sous Windows

Pour vérifier les ports des microservices Spring Boot :

```bash
netstat -ano | findstr 808
```

Les ports suivants doivent être utilisés :

```text
8080
8081
8082
8083
8084
8085
8086
8087
8089
```

Pour vérifier le ML Service :

```bash
netstat -ano | findstr 8001
```

Pour vérifier PostgreSQL :

```bash
netstat -ano | findstr 5432
```

---

# Configuration PostgreSQL

Les paramètres de développement sont :

| Paramètre | Valeur |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| Username | `postgres` |
| Password | `postgres` |

> **Important :** Ces identifiants sont destinés à l'environnement local de développement. Pour un environnement de production, utilisez des identifiants sécurisés et ne stockez jamais les mots de passe directement dans le dépôt Git.

---

# Docker

Chaque microservice Spring Boot ainsi que le frontend peuvent disposer de leur propre `Dockerfile` pour construire leurs images.

En phase de développement, les commandes suivantes sont privilégiées :

### Services Spring Boot

```bash
mvn spring-boot:run
```

### ML Service

```bash
python main.py
```

### Frontend

```bash
npm run dev
```

### Infrastructure

Le fichier `docker-compose.yml` orchestre notamment :

- PostgreSQL
- Zookeeper
- Kafka
- Ollama

---

# Architecture globale

```text
                              ┌──────────────────┐
                              │   React / Vite    │
                              │      :5173        │
                              └────────┬─────────┘
                                       │
                                  REST / HTTP
                                       │
                                       ▼
                              ┌──────────────────┐
                              │   API Gateway    │
                              │      :8080       │
                              └────────┬─────────┘
                                       │
          ┌──────────────┬─────────────┼──────────────┬──────────────┐
          │              │             │              │              │
          ▼              ▼             ▼              ▼              ▼
   ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
   │  Identity  │ │   Offer    │ │ Application│ │    File    │ │     AI     │
   │   :8081    │ │   :8082    │ │   :8083    │ │   :8084    │ │   :8085    │
   └────────────┘ └────────────┘ └────────────┘ └────────────┘ └─────┬──────┘
                                                                    │
                                                                    │
                                                                    ▼
                                                            ┌──────────────┐
                                                            │  ML Service  │
                                                            │    :8001     │
                                                            └──────┬───────┘
                                                                   │
                                                                   ▼
                                                            ┌──────────────┐
                                                            │    Ollama    │
                                                            │   :11434     │
                                                            └──────────────┘


          ┌────────────────┐       ┌────────────────┐
          │   Dashboard    │       │  Notification  │
          │     :8086      │       │     :8087      │
          └────────────────┘       └───────┬────────┘
                                           │
                                           │
                                    ┌──────▼───────┐
                                    │     Kafka    │
                                    │     :9092    │
                                    └──────┬───────┘
                                           │
                                           │
                                    ┌──────▼───────┐
                                    │  Zookeeper   │
                                    │     :2181    │
                                    └──────────────┘


                              ┌──────────────────┐
                              │    Messaging     │
                              │      :8089       │
                              │ WebSocket / REST │
                              └──────────────────┘


                              ┌──────────────────┐
                              │   PostgreSQL     │
                              │      :5432       │
                              │    + pgvector    │
                              └──────────────────┘
```

---

# Communication entre les composants

### Communication synchrone

La communication synchrone est principalement réalisée à travers des APIs REST/HTTP.

```text
Frontend
   │
   ▼
API Gateway
   │
   ├──► Identity Service
   ├──► Offer Service
   ├──► Application Service
   ├──► File Service
   ├──► AI Service
   ├──► Dashboard Service
   ├──► Notification Service
   └──► Messaging Service
```

### Communication asynchrone

Apache Kafka est utilisé pour la communication événementielle entre les services.

```text
Microservice
     │
     │ Event
     ▼
   Kafka
     │
     ├──► Notification Service
     ├──► Application Service
     └──► autres consommateurs
```

# Résumé de l'architecture

TalentAI repose sur une architecture **microservices** permettant de séparer les principales responsabilités de la plateforme.

- **API Gateway** : point d'entrée unique vers les microservices.
- **Identity Service** : authentification, autorisation et gestion des utilisateurs.
- **Offer Service** : création et gestion des offres d'emploi.
- **Application Service** : gestion des candidatures.
- **File Service** : gestion et stockage des CV et autres fichiers.
- **AI Service** : orchestration des traitements d'analyse IA et de screening.
- **ML Service** : exécution des modèles de Machine Learning et du pipeline d'analyse.
- **Dashboard Service** : statistiques et indicateurs.
- **Notification Service** : gestion des notifications liées aux événements.
- **Messaging Service** : communication temps réel via WebSocket.
- **Kafka** : communication événementielle asynchrone.
- **PostgreSQL** : persistance des données.
- **pgvector** : stockage et recherche de représentations vectorielles.
- **Ollama** : exécution locale de modèles de langage.
- **React / Vite** : interface utilisateur web.

---

# Développement

Pour contribuer au projet :

```bash
git checkout -b feature/nom-de-la-feature
```

Après les modifications :

```bash
git add .
git commit -m "feat: description de la modification"
git push origin feature/nom-de-la-feature
```

---

# Licence

Projet  — **TalentAI**.