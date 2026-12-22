FROM eclipse-temurin:25-jdk AS build
WORKDIR /backend
COPY . .
RUN ./gradlew --no-daemon build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /backend/build/libs/app.jar app.jar
COPY data/005930.csv data/005930.csv
ENTRYPOINT ["java", "-jar", "app.jar"]
