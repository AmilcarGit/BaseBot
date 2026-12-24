FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*
# algunas dependencias de Baileys se declaran por SSH y el build no tiene llave
RUN git config --global url."https://github.com/".insteadOf ssh://git@github.com/
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
CMD ["node", "inicio.js"]
