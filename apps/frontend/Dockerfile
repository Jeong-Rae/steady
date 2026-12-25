FROM debian:bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils gzip tar && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY . .
RUN ./mise trust && ./mise install
RUN ./mise run fe:build

FROM nginx:alpine
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/frontend/dist /usr/share/nginx/html
