
# Use Node.js 24
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy frontend source code
COPY . .

# Expose Vite port
EXPOSE 5173

# Start Vite so it is accessible outside the container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
