FROM node:24-alpine AS build
WORKDIR /workspace
RUN npm install -g pnpm@12.16.1
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/frontend/ apps/frontend/
RUN pnpm install --no-frozen-lockfile && pnpm --filter @steady/web build

FROM nginx:alpine
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/frontend/dist /usr/share/nginx/html
