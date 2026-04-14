# Deploy GuavaGPT to AWS (Step-by-Step)

This guide deploys the full application (React frontend + Spring Boot backend + H2 in-memory DB) to **AWS Elastic Beanstalk** using Docker.

---

## Prerequisites

- [AWS Account](https://aws.amazon.com/)
- [AWS CLI](https://aws.amazon.com/cli/) installed and configured
- [Docker](https://docs.docker.com/get-docker/) (for local build) or use AWS CodeBuild

---

## Step 1: Install AWS CLI

**macOS (Homebrew):**
```bash
brew install awscli
```

**Or download:** https://aws.amazon.com/cli/

---

## Step 2: Configure AWS CLI

```bash
aws configure
```

Enter when prompted:
- **AWS Access Key ID:** (from IAM → Users → Security credentials → Create access key)
- **AWS Secret Access Key:** (from same place)
- **Default region:** `us-east-1` (or your preferred region)
- **Default output format:** `json`

---

## Step 3: Create an Elastic Beanstalk Application

```bash
# Create the application
aws elasticbeanstalk create-application \
  --application-name guavagpt \
  --description "GuavaGPT - Inventory Management"

# Create an environment (Docker platform)
aws elasticbeanstalk create-environment \
  --application-name guavagpt \
  --environment-name guavagpt-env \
  --solution-stack-name "64bit Amazon Linux 2023 v6.3.0 running Docker"
```

Wait 5–10 minutes for the environment to become `Ready`. Check status:

```bash
aws elasticbeanstalk describe-environments \
  --application-name guavagpt \
  --environment-names guavagpt-env \
  --query 'Environments[0].Status'
```

---

## Step 4: Build and Push Docker Image to ECR

### 4a. Create ECR repository

```bash
aws ecr create-repository --repository-name guavagpt
```

Note the `repositoryUri` from the output (e.g. `123456789.dkr.ecr.us-east-1.amazonaws.com/guavagpt`).

### 4b. Log in to ECR

```bash
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
```

Replace `YOUR_ACCOUNT_ID` with your 12-digit AWS account ID (or use `aws sts get-caller-identity --query Account --output text`).

### 4c. Build the Docker image

```bash
cd /path/to/guava
docker build -t guavagpt .
```

### 4d. Tag and push to ECR

```bash
# Replace ACCOUNT_ID and REGION with your values
docker tag guavagpt:latest ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/guavagpt:latest
docker push ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/guavagpt:latest
```

---

## Step 5: Create Dockerrun.aws.json

Create this file in your project root (already included if present):

```json
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/guavagpt:latest"
  },
  "Ports": [
    {
      "ContainerPort": 8080
    }
  ]
}
```

Replace `ACCOUNT_ID` and `REGION` with your values.

---

## Step 6: Deploy to Elastic Beanstalk

### Option A: Deploy via EB CLI (recommended)

```bash
# Install EB CLI
pip install awsebcli

# Initialize (from project root)
eb init -p docker guavagpt --region us-east-1

# Create and deploy
eb create guavagpt-env
# Or update existing:
eb deploy
```

### Option B: Deploy via AWS Console

1. Go to [Elastic Beanstalk Console](https://console.aws.amazon.com/elasticbeanstalk)
2. Select the `guavagpt` application
3. Click **Upload and deploy**
4. Upload a zip containing:
   - `Dockerrun.aws.json` (with your ECR image URL)
   - Or use "Deploy from Docker" if available

### Option C: Deploy from source (no pre-built image)

```bash
# Create application version from local source
zip -r deploy.zip . -x "*.git*" -x "target/*" -x "frontend/node_modules/*"

aws elasticbeanstalk create-application-version \
  --application-name guavagpt \
  --version-label v1 \
  --source-bundle S3Bucket=your-bucket,S3Key=deploy.zip

aws elasticbeanstalk update-environment \
  --application-name guavagpt \
  --environment-name guavagpt-env \
  --version-label v1
```

---

## Step 7: Set Environment Variables

In AWS Console → Elastic Beanstalk → guavagpt-env → Configuration → Software → Environment properties, add:

| Name | Value |
|------|-------|
| `SPRING_PROFILES_ACTIVE` | `aws` |
| `PORT` | `8080` |
| `GROQ_API_KEY` | (optional) your Groq API key |
| `HUGGINGFACE_TOKEN` | (optional) your Hugging Face token |

Or via CLI:

```bash
aws elasticbeanstalk update-environment \
  --application-name guavagpt \
  --environment-name guavagpt-env \
  --option-settings \
    Namespace=aws:elasticbeanstalk:application:environment,OptionName=SPRING_PROFILES_ACTIVE,Value=aws \
    Namespace=aws:elasticbeanstalk:application:environment,OptionName=PORT,Value=8080
```

---

## Step 8: Access Your Application

After deployment completes (5–10 min), get the URL:

```bash
aws elasticbeanstalk describe-environments \
  --application-name guavagpt \
  --environment-names guavagpt-env \
  --query 'Environments[0].CNAME' \
  --output text
```

Or find it in the Elastic Beanstalk console. Open: `http://<environment-url>` or `https://...`

---

## Quick Deploy (All-in-One Script)

Save as `deploy-aws.sh` and run:

```bash
#!/bin/bash
set -e
REGION=us-east-1
APP_NAME=guavagpt
ENV_NAME=guavagpt-env

# Get account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_URI="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/${APP_NAME}"

# Build
docker build -t ${APP_NAME} .

# Push to ECR
aws ecr get-login-password --region ${REGION} | docker login --username AWS --password-stdin ${ECR_URI}
docker tag ${APP_NAME}:latest ${ECR_URI}:latest
docker push ${ECR_URI}:latest

# Create Dockerrun.aws.json
cat > Dockerrun.aws.json << EOF
{
  "AWSEBDockerrunVersion": "1",
  "Image": { "Name": "${ECR_URI}:latest" },
  "Ports": [{ "ContainerPort": 8080 }]
}
EOF

# Deploy (requires EB CLI: pip install awsebcli)
eb init -p docker ${APP_NAME} --region ${REGION}
eb deploy ${ENV_NAME} || eb create ${ENV_NAME}
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| 502 Bad Gateway | Wait for app to start (2–3 min). Check logs: `eb logs` |
| Health check fails | Ensure app listens on `PORT` (8080). Check `/health` endpoint |
| CORS errors | CORS allows `*.elasticbeanstalk.com` and `*.amazonaws.com` |
| Out of memory | Increase instance size in EB Configuration → Capacity |
| **ECR auth failed** | Attach `AmazonEC2ContainerRegistryReadOnly` to instance profile role: `aws iam attach-role-policy --role-name aws-elasticbeanstalk-ec2-role --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly` |
| **Connection refused (nginx)** | Container not running—often caused by ECR auth failure or app crash. Fix ECR first, then `eb logs` for container startup errors. |
| **AI chat: "Unable to reach server"** | Backend/container not responding. Same root cause as connection refused—fix deployment so container starts. |
| **Login UI / POC credentials not showing** | Old version deployed. Ensure `.ebignore` exists (deploy pulls from ECR, not builds). Redeploy after fixing ECR. |
| **no matching manifest for linux/amd64** | Image built on Apple Silicon (arm64). Build with `docker build --platform linux/amd64` for EC2. |

---

## Notes

- **H2 in-memory:** Data is lost when the app restarts. For persistent data, use RDS PostgreSQL.
- **Superadmin:** Set `SEED_SUPERADMIN_PASSWORD` before first run to create `superadmin@guavagpt.local`, or use **Sign up** and promote the user in the database if needed.
- **Cost:** Elastic Beanstalk + EC2 has a free tier for 12 months; check [AWS Free Tier](https://aws.amazon.com/free/).
