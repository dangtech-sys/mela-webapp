FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production || npm install --production --no-audit --no-fund
COPY . .
EXPOSE 8002
CMD ["npm","start"]
