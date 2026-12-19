import 'dotenv/config.js';
import express from "express";
import db from "./db/db.config.js";
import cors from "cors";

import mainRouter from "./src/api/main.routes.js";
import { errorHandler } from './src/middleware/error.hundler.js';

const app = express();



app.use(cors());
app.use(express.json());

app.use('/api', mainRouter);

app.use(errorHandler)



async function startServer() {
  try {
    const connection = await db.getConnection();
    console.log("Connected to the database");
    connection.release();
    
    const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

  } catch (error) {
    console.error("Failed to connect to the database:", error);
    
  }
}

startServer();