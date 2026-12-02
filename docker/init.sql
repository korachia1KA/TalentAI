\c postgres;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE DATABASE identity_db;
CREATE DATABASE offer_db;
CREATE DATABASE application_db;
CREATE DATABASE file_db;
CREATE DATABASE notification_db;
CREATE DATABASE dashboard_db;
CREATE DATABASE messaging_db;
CREATE DATABASE ai_db;

\c ai_db;
CREATE EXTENSION IF NOT EXISTS vector;
