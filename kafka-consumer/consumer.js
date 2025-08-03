const { Kafka } = require('kafkajs');
const log4js = require('log4js');
require('dotenv').config();

// Configure log4js
log4js.configure({
  appenders: {
    console: { type: 'console' },
    file: { type: 'file', filename: 'logs/consumer.log' }
  },
  categories: {
    default: { appenders: ['console', 'file'], level: 'info' }
  }
});

const logger = log4js.getLogger('kafka-consumer');

// Kafka configuration
const kafka = new Kafka({
  clientId: 'fullstack-consumer',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
});

const consumer = kafka.consumer({ groupId: 'fullstack-consumer-group' });

// Process database changes
async function processDatabaseChange(message) {
  try {
    const changeData = JSON.parse(message.value.toString());
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      source: 'kafka-consumer',
      topic: 'database-changes',
      operation: changeData.operation,
      table: changeData.table,
      data: changeData.data
    };

    logger.info('Database Change Processed:', JSON.stringify(logEntry));
    
    // Here you could add additional processing logic:
    // - Send notifications
    // - Update search indexes
    // - Trigger webhooks
    // - Generate analytics
    
  } catch (error) {
    logger.error('Error processing database change:', error);
  }
}

// Process user activity
async function processUserActivity(message) {
  try {
    const activityData = JSON.parse(message.value.toString());
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      source: 'kafka-consumer',
      topic: 'user-activity',
      userId: activityData.userId,
      action: activityData.action,
      ipAddress: activityData.ipAddress,
      userAgent: activityData.userAgent
    };

    logger.info('User Activity Processed:', JSON.stringify(logEntry));
    
    // Here you could add additional processing logic:
    // - Send email notifications
    // - Update user analytics
    // - Trigger security alerts
    // - Generate activity reports
    
  } catch (error) {
    logger.error('Error processing user activity:', error);
  }
}

// Start consuming messages
async function startConsumer() {
  try {
    await consumer.connect();
    logger.info('Kafka consumer connected');

    // Subscribe to database changes topic
    await consumer.subscribe({ topic: 'database-changes', fromBeginning: false });
    logger.info('Subscribed to database-changes topic');

    // Subscribe to user activity topic
    await consumer.subscribe({ topic: 'user-activity', fromBeginning: false });
    logger.info('Subscribed to user-activity topic');

    // Start consuming messages
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        logger.info(`Received message from topic: ${topic}`);
        
        if (topic === 'database-changes') {
          await processDatabaseChange(message);
        } else if (topic === 'user-activity') {
          await processUserActivity(message);
        }
      },
    });

    logger.info('Kafka consumer started successfully');

  } catch (error) {
    logger.error('Error starting Kafka consumer:', error);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown() {
  try {
    logger.info('Shutting down Kafka consumer...');
    await consumer.disconnect();
    logger.info('Kafka consumer disconnected');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start the consumer
startConsumer().catch((error) => {
  logger.error('Failed to start consumer:', error);
  process.exit(1);
}); 