import mongoose from "mongoose";
import { setServers } from "node:dns";

const dbconnect = async () => {
  const atlasUri = process.env.MONGODB_URI;
  const uri = atlasUri || "mongodb://localhost:27017/chat-app";
  const label = atlasUri ? "Atlas" : "Local";
  const dnsServers = process.env.MONGODB_DNS_SERVERS
    ?.split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (dnsServers?.length) {
    setServers(dnsServers);
  }

  const conn = await mongoose.connect(uri, {
  dbName: process.env.MONGODB_DATABASE || "chat-app",
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
});

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });

  console.log(`MongoDB connected (${label}): ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default dbconnect;
