FROM eclipse-temurin:25-jdk-alpine AS build
WORKDIR /app

# Copy Maven wrapper from the repository root
COPY .mvn/ .mvn/
COPY mvnw .
RUN chmod +x mvnw

COPY backend/pom.xml .
RUN ./mvnw dependency:go-offline -B
COPY backend/src ./src
RUN ./mvnw clean package -DskipTests -B

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Xmx380m", "-Xms256m", "-jar", "app.jar"]

