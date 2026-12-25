FROM debian:bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils gzip tar && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY . .
RUN ./mise trust && ./mise install
RUN ./mise run be-app:build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /workspace/apps/backend/app/build/libs/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
