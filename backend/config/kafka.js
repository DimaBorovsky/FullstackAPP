const { Kafka } = require('kafkajs');
const log4js = require('log4js');

const logger = log4js.getLogger('kafka');

let kafka;

// Initialize Kafka connection
async function initializeKafka() {
  try {
    kafka = new Kafka({
      clientId: 'fullstack-app',
      brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
      retry: {
        initialRetryTime: 100,
        retries: 8
      }
    });

    // Test connection
    const admin = kafka.admin();
    await admin.connect();
    
    // Create topics if they don't exist
    await admin.createTopics({
      topics: [
        {
          topic: 'database-changes',
          numPartitions: 3,
          replicationFactor: 1
        },
        {
          topic: 'user-activity',
          numPartitions: 3,
          replicationFactor: 1
        }
      ]
    });
    
    await admin.disconnect();
    
    logger.info('Kafka initialized successfully');
    return kafka;
  } catch (error) {
    logger.error('Kafka initialization failed:', error);
    // Don't throw error to allow app to start without Kafka
    return null;
  }
}

// Get Kafka instance
function getKafka() {
  return kafka;
}

// Send message to Kafka
async function sendMessage(topic, message) {
  if (!kafka) {
    logger.warn('Kafka not available, skipping message');
    return;
  }

  try {
    const producer = kafka.producer();
    await producer.connect();
    
    await producer.send({
      topic,
      messages: [
        { value: JSON.stringify(message) }
      ]
    });
    
    await producer.disconnect();
    logger.info(`Message sent to topic: ${topic}`);
  } catch (error) {
    logger.error('Error sending message to Kafka:', error);
  }
}

module.exports = {
  initializeKafka,
  getKafka,
  sendMessage
}; 