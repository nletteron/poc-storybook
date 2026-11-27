FROM node:24-alpine AS build

WORKDIR /workspace/taskbox

COPY taskbox/package.json taskbox/package-lock.json ./

RUN npm ci

COPY taskbox/ ./
RUN npm run build-storybook -- --disable-telemetry

FROM nginx:stable-alpine

COPY --from=build /workspace/taskbox/storybook-static/ /usr/share/nginx/html/

EXPOSE 80