#!/bin/bash

# Fullstack Application Startup Script
# This script starts the entire application with Docker Compose

echo "🚀 Starting Fullstack Application..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose and try again."
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p backend/logs
mkdir -p kafka-consumer/logs

# Start all services
echo "🐳 Starting all services with Docker Compose..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Check service health
echo "🔍 Checking service health..."

# Check backend health
if curl -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "✅ Backend API is running at http://localhost:3001"
else
    echo "⚠️  Backend API is starting up..."
fi

# Check frontend
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running at http://localhost:3000"
else
    echo "⚠️  Frontend is starting up..."
fi

# Check TiDB
if docker exec fullstack-tidb mysql -u root -e "SELECT 1;" > /dev/null 2>&1; then
    echo "✅ TiDB database is running at localhost:4000"
else
    echo "⚠️  TiDB database is starting up..."
fi

# Check Kafka
if docker exec fullstack-kafka kafka-topics --list --bootstrap-server localhost:9092 > /dev/null 2>&1; then
    echo "✅ Kafka is running at localhost:9092"
else
    echo "⚠️  Kafka is starting up..."
fi

echo ""
echo "🎉 Application startup initiated!"
echo ""
echo "📱 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   TiDB: localhost:4000"
echo "   Kafka: localhost:9092"
echo ""
echo "🔑 Default credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📊 View logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Stop the application:"
echo "   docker-compose down"
echo ""
echo "⏳ Services may take a few minutes to fully start up..." 