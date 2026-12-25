FROM eclipse-temurin:25-jdk AS build
WORKDIR /workspace
COPY . .
RUN ./gradlew --no-daemon :app:build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /workspace/apps/backend/app/build/libs/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
