# SimInChina standalone read-only stdio MCP server (zero external npm dependencies).
# Compatible with Glama automated inspection and local container stdio clients.
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json server.json glama.json LICENSE README.md ./
COPY src/ ./src/
COPY data/ ./data/

ENV NODE_ENV=production
ENV HOME=/home/node

USER node

CMD ["node", "src/index.mjs"]
