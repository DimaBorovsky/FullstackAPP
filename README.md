# Fullstack Application with Authentication and Monitoring

A complete full-stack application built with Node.js, React, TiDB, and Apache Kafka, featuring authentication, database integration, and comprehensive monitoring capabilities.

## 🏗️ Architecture Overview

### Technology Stack
- **Frontend**: React.js with modern hooks and context API
- **Backend**: Node.js with Express.js
- **Database**: TiDB (MySQL-compatible distributed database)
- **Message Queue**: Apache Kafka
- **Containerization**: Docker & Docker Compose
- **Logging**: log4js with structured JSON logging
- **Authentication**: JWT tokens with database storage

### System Components
1. **Frontend React App** - User interface with authentication
2. **Backend API** - RESTful API with authentication and user management
3. **TiDB Database** - Distributed SQL database
4. **Apache Kafka** - Message broker for Change Data Capture (CDC)
5. **Kafka Consumer** - Real-time data processing application

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Git

### Running the Application

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fullstack-app
   ```

2. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - TiDB: localhost:4000
   - Kafka: localhost:9092

4. **Default credentials**
   - Username: `admin`
   - Password: `admin123`

## 📁 Project Structure

```
fullstack-app/
├── backend/                 # Node.js API server
│   ├── config/             # Database and Kafka configuration
│   ├── routes/             # API routes (auth, users)
│   ├── middleware/         # Custom middleware
│   ├── logs/               # Application logs
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── Dockerfile          # Backend container
├── frontend/               # React application
│   ├── public/             # Static files
│   ├── src/                # React source code
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── App.js          # Main app component
│   ├── package.json        # Frontend dependencies
│   └── Dockerfile          # Frontend container
├── kafka-consumer/         # Kafka consumer application
│   ├── consumer.js         # Main consumer logic
│   ├── package.json        # Consumer dependencies
│   └── Dockerfile          # Consumer container
├── database/               # Database files
│   ├── schema.sql          # Database schema
│   └── seed.sql            # Initial data
├── docker-compose.yml      # Service orchestration
└── README.md              # This file
```

## 🔧 Features

### Authentication System
- User registration and login
- JWT token-based authentication
- Token storage in database
- Password hashing with bcrypt
- Form validation and error handling

### User Management
- User profile management
- Activity logging
- Account deletion
- Session management

### Monitoring & Logging
- **User Activity Logging**: Every login/logout is logged with timestamp, user ID, action, and IP address
- **Database Change Monitoring**: All database operations are logged using Change Data Capture (CDC)
- **Real-time Processing**: Kafka consumer processes database changes and user activities
- **Structured Logging**: JSON format logs for easy parsing and analysis

### Database Features
- TiDB distributed database
- Automatic table creation
- Default user creation
- Foreign key relationships
- Optimized indexes

### Message Queue Integration
- Apache Kafka for event streaming
- Database change events
- User activity events
- Real-time consumer processing

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Verify JWT token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/activity` - Get user activity logs
- `DELETE /api/users/account` - Delete user account
- `GET /api/users/` - Get all users (admin)

### Health Check
- `GET /health` - API health status

## 📊 Monitoring & Observability

### Logging Format
All logs are in structured JSON format:

```json
{
  "timestamp": "2024-01-01T12:00:00.000Z",
  "userId": 1,
  "action": "LOGIN",
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "source": "backend"
}
```

### Database Change Logging
Every database operation (INSERT, UPDATE, DELETE) is logged and sent to Kafka:

```json
{
  "timestamp": "2024-01-01T12:00:00.000Z",
  "table": "users",
  "operation": "INSERT",
  "data": { "id": 1, "username": "admin" },
  "source": "database"
}
```

### Kafka Topics
- `database-changes` - Database operation events
- `user-activity` - User activity events

## 🛠️ Development

### Local Development Setup

1. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   
   # Consumer
   cd ../kafka-consumer
   npm install
   ```

2. **Environment configuration**
   ```bash
   # Copy environment files
   cp backend/env.example backend/.env
   cp kafka-consumer/env.example kafka-consumer/.env
   ```

3. **Start services individually**
   ```bash
   # Start database and Kafka
   docker-compose up -d tidb pd tikv zookeeper kafka
   
   # Start backend
   cd backend && npm run dev
   
   # Start frontend
   cd frontend && npm start
   
   # Start consumer
   cd kafka-consumer && npm start
   ```

### Environment Variables

#### Backend (.env)
```env
PORT=3001
NODE_ENV=development
DB_HOST=localhost
DB_PORT=4000
DB_USER=root
DB_PASSWORD=
DB_NAME=fullstack_app
JWT_SECRET=your-secret-key
KAFKA_BROKER=localhost:9092
FRONTEND_URL=http://localhost:3000
```

#### Kafka Consumer (.env)
```env
NODE_ENV=development
KAFKA_BROKER=localhost:9092
```

## 🐳 Docker Commands

### Useful Docker Commands
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up -d --build

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f consumer

# Access database
docker exec -it fullstack-tidb mysql -u root -p

# Access Kafka
docker exec -it fullstack-kafka kafka-topics --list --bootstrap-server localhost:9092
```

## 🔍 Troubleshooting

### Common Issues

1. **Port conflicts**
   - Ensure ports 3000, 3001, 4000, 9092 are available
   - Check with `netstat -tulpn | grep :3000`

2. **Database connection issues**
   - Wait for TiDB to fully start (may take 30-60 seconds)
   - Check TiDB logs: `docker-compose logs tidb`

3. **Kafka connection issues**
   - Ensure Zookeeper is running before Kafka
   - Check Kafka logs: `docker-compose logs kafka`

4. **Frontend not loading**
   - Check if backend API is running
   - Verify proxy configuration in package.json

### Health Checks
- Backend: http://localhost:3001/health
- Frontend: http://localhost:3000
- TiDB: `mysql -h localhost -P 4000 -u root`

## 📈 Performance & Scaling

### Current Configuration
- Single TiDB instance (can be scaled to cluster)
- Single Kafka broker (can be scaled to cluster)
- Stateless backend services (horizontally scalable)

### Scaling Considerations
- Add TiDB cluster nodes for database scaling
- Add Kafka brokers for message throughput
- Use load balancer for multiple backend instances
- Implement Redis for session caching

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- SQL injection prevention with parameterized queries

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions or issues, please create an issue in the repository or contact the development team. 