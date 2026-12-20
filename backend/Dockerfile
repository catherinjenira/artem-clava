# syntax=docker/dockerfile:1

FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace

COPY mvnw pom.xml ./
COPY .mvn ./.mvn
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw \
    && ./mvnw dependency:go-offline -B

COPY src ./src
RUN ./mvnw clean package -DskipTests -B \
    && rm -f target/*.jar.original

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

# freetype/fontconfig support headless AWT ImageIO; wget supports Docker healthcheck
RUN apk add --no-cache freetype fontconfig ttf-dejavu wget \
    && addgroup -S spring \
    && adduser -S spring -G spring \
    && mkdir -p /app/data \
    && chown -R spring:spring /app

COPY --from=builder --chown=spring:spring /workspace/target/artem-clava-backend-*.jar /app/app.jar

USER spring

VOLUME ["/app/data"]
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=25s --retries=5 \
  CMD wget -qO- http://127.0.0.1:8080/api/health/ >/dev/null || exit 1

ENTRYPOINT ["java", "-Djava.awt.headless=true", "-jar", "/app/app.jar"]
