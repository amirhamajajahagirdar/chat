import express from "express";
import dotenv from "dotenv";
import dbconnect from './db/dbconnect.js';

const app = express();

dotenv.config();

app.get("/", (req, res) => {
  res.send("Server is working");
});
const port = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await dbconnect();
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed; server was not started:", error.message);
    process.exitCode = 1;
  }
};

startServer();
