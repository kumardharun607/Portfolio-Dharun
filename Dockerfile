# Build Stage
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Run Stage
FROM eclipse-temurin:21-jdk-jammy
WORKDIR /app
COPY --from=build /app/target/portfolio-1.0.0.jar portfolio.jar

# Expose the port Render assigns
EXPOSE 8080

# Run with memory limits for Render's free tier
ENTRYPOINT ["java", "-Xmx300m", "-Xss256k", "-XX:+UseContainerSupport", "-jar", "portfolio.jar"]