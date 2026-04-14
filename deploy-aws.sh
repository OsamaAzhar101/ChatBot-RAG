#!/bin/bash
# Deploy GuavaGPT to AWS Elastic Beanstalk
# Prerequisites: AWS CLI, Docker, EB CLI (pip install awsebcli)
set -e

REGION=${REGION:-us-east-1}
APP_NAME=guavagpt
ENV_NAME=guavagpt-env

echo "=== Building Docker image for linux/amd64 (EC2) - no cache to ensure latest frontend ==="
docker build --platform linux/amd64 --no-cache -t ${APP_NAME} .

echo "=== Getting AWS account ID ==="
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_URI="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/${APP_NAME}"

echo "=== Creating ECR repository if needed ==="
aws ecr describe-repositories --repository-names ${APP_NAME} 2>/dev/null || \
  aws ecr create-repository --repository-name ${APP_NAME}

echo "=== Logging into ECR ==="
aws ecr get-login-password --region ${REGION} | \
  docker login --username AWS --password-stdin ${ECR_URI}

# Use unique tag so EB pulls the NEW image (avoid "latest" cache)
IMAGE_TAG="v$(date +%s)"
echo "=== Pushing image to ECR (tag: ${IMAGE_TAG}) ==="
docker tag ${APP_NAME}:latest ${ECR_URI}:${IMAGE_TAG}
docker push ${ECR_URI}:${IMAGE_TAG}

echo "=== Creating Dockerrun.aws.json (forces new image pull) ==="
cat > Dockerrun.aws.json << EOF
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "${ECR_URI}:${IMAGE_TAG}",
    "Update": "true"
  },
  "Ports": [{ "ContainerPort": 8080 }]
}
EOF

echo "=== Waiting for environment to be Ready (if updating) ==="
while true; do
  STATUS=$(aws elasticbeanstalk describe-environments --environment-names ${ENV_NAME} --query 'Environments[0].Status' --output text 2>/dev/null || echo "Unknown")
  echo "  Environment status: ${STATUS}"
  if [ "$STATUS" = "Ready" ]; then break; fi
  if [ "$STATUS" = "Terminated" ] || [ "$STATUS" = "Terminating" ]; then
    echo "ERROR: Environment is ${STATUS}. Cannot deploy."
    exit 1
  fi
  echo "  Waiting 30s..."
  sleep 30
done

echo "=== Deploying to Elastic Beanstalk ==="
if command -v eb &> /dev/null; then
  eb init -p docker ${APP_NAME} --region ${REGION} 2>/dev/null || true
  eb deploy ${ENV_NAME} 2>/dev/null || eb create ${ENV_NAME}
  echo "=== Done! Get URL with: eb status ==="
else
  echo "EB CLI not installed. Run: pip install awsebcli"
  echo "Then: eb init -p docker ${APP_NAME} --region ${REGION}"
  echo "      eb create ${ENV_NAME}"
  echo ""
  echo "Or deploy manually via AWS Console using Dockerrun.aws.json"
fi
