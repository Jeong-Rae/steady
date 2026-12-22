FROM eclipse-temurin:25-jdk AS build
WORKDIR /backend
COPY . .
RUN ./gradlew --no-daemon build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /backend/build/libs/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
