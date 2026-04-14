# Stage 1: Build React frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ENV DISABLE_ESLINT_PLUGIN=true
RUN npm run build

# Stage 2: Build Spring Boot with embedded frontend
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B || true

COPY src ./src
COPY --from=frontend-build /app/frontend/build ./frontend/build
RUN mvn clean package -DskipTests -B -Pdocker

# Run stage - JVM tuned for t3.micro/small (low memory, faster startup)
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0"
# Use AWS profile when running in Elastic Beanstalk (H2 in-memory, no external DB)
ENV SPRING_PROFILES_ACTIVE=aws
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
