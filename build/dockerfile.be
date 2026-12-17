FROM node:26-alpine AS builder
COPY --from=ghcr.io/pnpm/pnpm:12-alpine /opt/pnpm /opt/pnpm
ENV PATH="/opt/pnpm:$PATH" PNPM_HOME="/pnpm"
WORKDIR /serve/account-center-be

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY be/package.json ./be/
COPY dto/package.json ./dto/
RUN --mount=type=cache,id=ijia-account-be-pnpm,target=/pnpm/store \
    pnpm --filter @ijia/account-be... install --frozen-lockfile

COPY tsconfig.base.json ./
COPY dto/src ./dto/src
COPY be/tsconfig.json be/rolldown.config.ts ./be/
COPY be/src ./be/src
RUN pnpm --dir be build

FROM node:26-alpine
WORKDIR /serve/account-center-be/be
COPY --from=builder /serve/account-center-be/be/dist ./dist
COPY be/config.jsonc ./

EXPOSE 3000

ENV DATABASE_URL="postgresql://ijia_web@localhost:5432/ijia"
ENV OSS_ROOT_DIR="./store/oss"
ENV LISTEN="0.0.0.0:3000"

CMD ["node", "dist/server/main.mjs"]
