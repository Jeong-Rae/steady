FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /backend
COPY . .
RUN mvn -B package

FROM eclipse-temurin:25-jre
WORKDIR /app
ARG MODULE
COPY --from=build /backend/${MODULE}/target/${MODULE}-1.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
