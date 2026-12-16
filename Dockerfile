FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY src ./src
COPY public ./public
RUN npm run build
FROM node:24-bookworm-slim
ENV LOCAL_SPEECH_PYTHON=/opt/speech/bin/python LOCAL_SPEECH_MODELS=/models PYTHONDONTWRITEBYTECODE=1
ENV NODE_ENV=production PORT=8196 HOST=127.0.0.1
WORKDIR /app
COPY --from=build /app/public ./public
COPY serve.js ./
COPY umbrel-launcher.js ./
COPY src/actions.js src/approval.js src/google.js src/local-brain.js src/local-speech.js ./src/
COPY src/upstream ./src/upstream
COPY speech ./speech
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates libgomp1 && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /opt/speech && /opt/speech/bin/pip install --no-cache-dir --only-binary=:all: -r speech/requirements.txt
COPY package.json ./
USER node
EXPOSE 8080
CMD ["node", "serve.js"]
