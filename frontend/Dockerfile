# Builder stage
FROM node:20-alpine AS builder
WORKDIR /app

# Copier les fichiers package en premier (optimisation cache)
COPY package*.json ./
RUN npm install

# Copier le reste du code
COPY . .

# Build de l'application React
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Copier une configuration nginx simple
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]