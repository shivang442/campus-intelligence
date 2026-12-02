# syntax=docker/dockerfile:1

# Stage 1: Build Spring Boot fat JAR using Maven & JDK 17
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /build

# Cache Maven dependencies before copying application source
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build the application JAR (tests are run in CI/local verification)
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Minimal JRE 17 runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create non-root user and writable upload directory
RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && mkdir -p /app/uploads \
    && chown -R appuser:appgroup /app

COPY --from=builder --chown=appuser:appgroup /build/target/*.jar /app/app.jar

USER appuser

# Render injects PORT dynamically; Spring Boot binds via server.port=${PORT:8080}
EXPOSE 8080

# Tuned for 512MB container memory limits on Render free tier
ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0 -Djava.security.egd=file:/dev/./urandom"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
