GuavaGPT - Inventory Management Knowledge Base Application
Overview
GuavaGPT is a specialized AI-powered application developed by the OASys Team for Viv, focusing on inventory management and intelligent knowledge management. The application connects to the OpenAI API to provide dynamic, real-time answers based on Viv's inventory data. It is designed to optimize operations by offering seamless integration with user and FAQ management, API key management, and enhanced security protocols.

Key Features
AI-Powered Inventory Queries: GuavaGPT integrates with OpenAI's GPT API to provide answers based on the knowledge base of Viv's inventory, making it easy to retrieve real-time information about stock levels, orders, and product details.

User Management: A dedicated UI allows administrators to easily manage user accounts, assign roles, and set access permissions to ensure that only authorized users can access sensitive data.

FAQ Management: The application features an intuitive UI for managing frequently asked questions related to inventory management. This enables admins to provide instant, automated responses to common queries, improving user experience and reducing support workload.

API Key Management: Administrators can update and manage the OpenAI API key through a secure and user-friendly interface, ensuring that the system remains connected to OpenAI's services without manual intervention.

Enhanced Security: GuavaGPT uses the latest security standards, including Spring Security 6, for authentication, authorization, and protection against vulnerabilities. Sensitive data is encrypted using modern encryption mechanisms both in transit and at rest.

Security
GuavaGPT employs a strong security framework to safeguard the integrity and confidentiality of your business data.

Spring Security 6: Integrated with the latest version of Spring Security to provide advanced protection, including secure authentication and authorization mechanisms.

Encryption:

Data-at-Rest Encryption: Ensures that sensitive data stored in the database is encrypted, preventing unauthorized access.

Data-in-Transit Encryption: Secures communication between clients and servers through SSL/TLS encryption to prevent eavesdropping.

Role-Based Access Control (RBAC): Access to different sections of the application is based on roles, allowing administrators to control permissions and ensure that users only access relevant data.

Components
User Management
The User Management component allows administrators to easily manage users through the application’s UI. They can:

Add, edit, or delete users.

Assign roles to users, ensuring that only authorized individuals can access specific features, such as inventory data or system settings.

FAQ Management
The FAQ Management feature provides a simple interface for creating and updating frequently asked questions related to inventory. Admins can:

Add new FAQ entries for inventory-related queries.

Edit or delete existing FAQs.

Ensure that users have immediate, automated answers to common queries.

API Key Management
GuavaGPT includes a secure API Key Management feature that allows administrators to:

Update the OpenAI API key without requiring manual changes in configuration files.

Ensure that the application always has access to the latest OpenAI services without downtime or service interruptions.

Getting Started
To run GuavaGPT, follow the steps below to set up the project:

Prerequisites
Java 17+ for the backend framework.

Maven for managing dependencies.

Spring Boot 3.x for building and running the application.

OpenAI API Key for connecting to the GPT API.

A MySQL or compatible database for storing inventory and user-related data.

Setup
Clone the Repository: Start by cloning the project repository and navigate to the project directory.

Install Dependencies: Use Maven to install the required dependencies for the project.

Configure OpenAI API: Update the application.properties file with your OpenAI API key.

Database Configuration: Set up the database by updating connection details in application.properties for your database server and credentials.

Run the Application: Start the application locally using Maven, and access it through the default port.

### Environment variables

Set these in your shell or deployment platform (do not commit real values):

| Variable | Purpose |
|----------|---------|
| `GROQ_API_KEY` | Groq API key for chat |
| `HUGGINGFACE_TOKEN` | Hugging Face token for embeddings / semantic FAQ search |
| `JWT_SECRET_KEY` | Optional. Base64-encoded JWT signing secret. If unset, a **development-only** default is used; override in production (`openssl rand -base64 32`). |
| `SEED_SUPERADMIN_PASSWORD` | If set before the first run, creates `superadmin@guavagpt.local` with this password. If unset, use **Sign up** or another admin bootstrap flow. |

Frontend: copy `frontend/.env.example` to `frontend/.env` and set `REACT_APP_API_BASE_URL` when the API is not served from the same origin.

User Interface
The UI is designed to be simple and user-friendly, enabling administrators to manage:

User Accounts: Manage users and set appropriate roles and permissions.

FAQs: Add or edit frequently asked questions for quicker responses to inventory-related queries.

API Key: Update the OpenAI API key seamlessly without requiring backend changes.

Key UI Components:
User Management Interface: A section where administrators can create, edit, or remove users.

FAQ Management: Allows admins to modify frequently asked questions related to inventory and related topics.

API Key Management: A secure section for updating the OpenAI API key, ensuring the application stays connected to OpenAI's services.

Security Features
Spring Security 6: Implements modern security features like OAuth2 and JWT for secure authentication and authorization.

Encryption: Uses AES-256 for data-at-rest encryption and TLS 1.2+ for secure data transmission.

Role-Based Access Control (RBAC): Access to different application features is determined by user roles, ensuring only authorized users can make sensitive changes.

 
 
## Deployment (AWS)

For a step-by-step guide to deploy on AWS with H2 in-memory DB, React frontend, and Spring Boot backend, see **[DEPLOY-AWS.md](DEPLOY-AWS.md)**.

## Deployment (Railway)

1. **Add PostgreSQL**: In your Railway project, add a PostgreSQL service and link it to your app.
2. **Variables**: Set these in Railway → Variables:
   - `SPRING_PROFILES_ACTIVE` = `railway`
   - `GROQ_API_KEY` = your Groq API key
   - `HUGGINGFACE_TOKEN` = your Hugging Face token
   - `JWT_SECRET_KEY` = Base64 secret for JWT (production)
   - `SEED_SUPERADMIN_PASSWORD` = initial superadmin password (first deploy only), or rely on signup
3. **Deploy**: Push to your connected repo. Railway will build from the Dockerfile and use `/health` for healthchecks.

## Deployment (Fly.io)

1. **Install flyctl**: `brew install flyctl` (or see [fly.io/docs](https://fly.io/docs/hands-on/install-flyctl/))
2. **Launch app**: Run `fly launch` in the project root. Choose an app name (or use `guavagpt`), region, and decline adding a Postgres database if prompted (we'll attach one separately).
3. **Add PostgreSQL**: Create a Postgres cluster and attach it to your app:
   ```bash
   fly postgres create --name guavagpt-db
   fly postgres attach guavagpt-db --app guavagpt
   ```
   This sets `DATABASE_URL` automatically. Use your app name if different from `guavagpt`.
4. **Secrets**: Set API keys and bootstrap password (example):
   ```bash
   fly secrets set GROQ_API_KEY=your_groq_key HUGGINGFACE_TOKEN=your_hf_token JWT_SECRET_KEY="$(openssl rand -base64 32)" SEED_SUPERADMIN_PASSWORD='choose-a-strong-password'
   ```
5. **Deploy**: Run `fly deploy`. The app will build from the Dockerfile and use `/health` for health checks.

## Deployment (Google Cloud Run)

### Prerequisites

- [Google Cloud CLI](https://cloud.google.com/sdk/docs/install) (`gcloud`)
- A Google Cloud project with billing enabled

### 1. Initial setup

```bash
gcloud init
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com sqladmin.googleapis.com
```

### 2. Cloud SQL (PostgreSQL)

Create a Cloud SQL instance in the same region as your Cloud Run service:

```bash
gcloud sql instances create guavagpt-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1
```

Create a database and user:

```bash
gcloud sql databases create guavagpt --instance=guavagpt-db
gcloud sql users create guavagpt --instance=guavagpt-db --password=YOUR_DB_PASSWORD
```

Get the instance connection name:

```bash
gcloud sql instances describe guavagpt-db --format='value(connectionName)'
# Output: PROJECT_ID:REGION:guavagpt-db
```

### 3. Deploy from source

Create `env.yaml` (add to `.gitignore`; do not commit):

```yaml
SPRING_PROFILES_ACTIVE: cloudrun
DB_URL: "jdbc:postgresql:///guavagpt?cloudSqlInstance=PROJECT_ID:REGION:guavagpt-db&socketFactory=com.google.cloud.sql.postgres.SocketFactory"
DB_USER: guavagpt
DB_PASSWORD: YOUR_DB_PASSWORD
DB_DRIVER: org.postgresql.Driver
GROQ_API_KEY: your_groq_key
HUGGINGFACE_TOKEN: your_hf_token
```

Replace `PROJECT_ID`, `REGION`, `YOUR_DB_PASSWORD`, and API keys with your values.

Deploy:

```bash
gcloud run deploy guavagpt \
  --source . \
  --region=us-central1 \
  --allow-unauthenticated \
  --add-cloudsql-instances=PROJECT_ID:REGION:guavagpt-db \
  --env-vars-file=env.yaml
```

### 4. Using Secret Manager (recommended for production)

Store secrets in Secret Manager, then reference them:

```bash
gcloud run deploy guavagpt \
  --source . \
  --region=us-central1 \
  --allow-unauthenticated \
  --add-cloudsql-instances=PROJECT_ID:REGION:guavagpt-db \
  --set-env-vars="SPRING_PROFILES_ACTIVE=cloudrun,DB_URL=...,DB_USER=guavagpt" \
  --set-secrets="DB_PASSWORD=guavagpt-db-password:latest,GROQ_API_KEY=groq-key:latest,HUGGINGFACE_TOKEN=hf-token:latest"
```

### 5. Grant Cloud SQL access

Ensure the Cloud Run service account can connect to Cloud SQL:

```bash
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/cloudsql.client"
```

### Notes

- Cloud Run sets `PORT` automatically; the app uses `${PORT:8080}`.
- The app uses `/health` for health checks.
- CORS allows `https://*.run.app` for frontend access.

For support or any queries, please contact the OASys Team at support@oasys.com.