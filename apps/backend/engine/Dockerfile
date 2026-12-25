FROM eclipse-temurin:25-jdk AS build
WORKDIR /workspace
COPY . .
RUN ./gradlew --no-daemon :engine:build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /workspace/apps/backend/engine/build/libs/app.jar app.jar
COPY apps/backend/engine/data/005930.csv data/005930.csv
ENTRYPOINT ["java", "-jar", "app.jar"]
