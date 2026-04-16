const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      'mongodb://genesisdiaz_db_user:xGaS1479ozJMGxSU@ac-laqtmte-shard-00-00.vig3uoh.mongodb.net:27017,ac-laqtmte-shard-00-01.vig3uoh.mongodb.net:27017,ac-laqtmte-shard-00-02.vig3uoh.mongodb.net:27017/?ssl=true&replicaSet=atlas-p5f9zs-shard-0&authSource=admin&appName=Cluster0',
      {
        // Connection pool settings for traditional long-running server
        maxPoolSize: 50,           // Max concurrent connections; adjust based on peak load
        minPoolSize: 10,           // Pre-warmed connections ready for traffic
        maxIdleTimeMS: 300000,     // 5 minutes: Keep idle connections for reuse
        connectTimeoutMS: 10000,   // 10s: Fail fast on connection issues
        socketTimeoutMS: 45000,    // 45s: Prevent hanging queries
        serverSelectionTimeoutMS: 5000, // 5s: Quick failover on replica set topology changes
      }
    );
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;