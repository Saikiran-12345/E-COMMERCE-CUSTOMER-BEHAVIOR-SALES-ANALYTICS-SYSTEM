FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all source files
COPY . .

# Expose Vite's default port
EXPOSE 5173 5174

# Command to run the application
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
