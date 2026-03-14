# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Set the API URL to be a relative path so nginx can proxy it
ENV VITE_API_URL=/api
RUN npm run build

# Serve stage
FROM nginx:alpine
# Copy built assets to nginx
COPY --from=builder /app/dist /usr/share/nginx/html
# Update nginx config to proxy /api requests to backend and handle React router
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
    location /api/ { \
        proxy_pass http://backend:8080/api/; \
        proxy_set_header Host $host; \
        proxy_set_header X-Real-IP $remote_addr; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
