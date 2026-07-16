FROM maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN addgroup --system careerpilot && adduser --system --ingroup careerpilot careerpilot
RUN mkdir -p /app/uploads && chown careerpilot:careerpilot /app/uploads
COPY --from=builder /app/target/*.jar app.jar
USER careerpilot
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Djava.security.egd=file:/dev/./urandom", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "app.jar"]
