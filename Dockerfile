# ---------- Etapa 1: build ----------
FROM oven/bun:1.5-slim AS build
WORKDIR /app

# Dependências primeiro: esta camada só é refeita quando o package.json ou o bun.lock mudam.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

# Código e build de produção (gera a pasta .output).
COPY . .
RUN bun run build

# ---------- Etapa 2: produção ----------
FROM oven/bun:1.5-slim AS production
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

# Só o resultado do build entra na imagem final.
COPY --from=build --chown=bun:bun /app/.output ./.output

USER bun
EXPOSE 3000
CMD ["bun", ".output/server/index.mjs"]