FROM mcr.microsoft.com/playwright:v1.37.1-focal

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --silent
COPY . .
RUN npm run playwright:install
EXPOSE 8888
CMD ["npm", "run", "mcp:dev"]