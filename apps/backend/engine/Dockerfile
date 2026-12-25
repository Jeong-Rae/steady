FROM debian:bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils gzip tar && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY . .
RUN ./mise trust && ./mise install
RUN ./mise run be-engine:build

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /workspace/apps/backend/engine/build/libs/app.jar app.jar
COPY apps/backend/engine/data/005930.csv data/005930.csv
ENTRYPOINT ["java", "-jar", "app.jar"]
