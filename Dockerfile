# Build the site, then run one Node process that serves the site and the API.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production ENQUIRIES_FILE=/data/enquiries.json PORT=4000 TRUST_PROXY=1
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
VOLUME /data
EXPOSE 4000
CMD ["node", "server/index.js"]
