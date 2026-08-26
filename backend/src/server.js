import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import recordsRoutes from "./routes/records.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


/* ---------------- MIDDLEWARE ---------------- */

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());


/* ---------------- DATABASE ---------------- */

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/mediguide";


mongoose
  .connect(MONGO_URI)
  .then(() => {

    console.log(
      "MongoDB connected successfully"
    );

  })
  .catch((error) => {

    console.error(
      "MongoDB connection failed:",
      error.message
    );

  });


/* ---------------- TEST API ---------------- */

app.get("/", (req, res) => {

  res.json({
    message: "MediGuide Backend API is running"
  });

});


/* ---------------- RECORDS API ---------------- */

app.use(
  "/api/records",
  recordsRoutes
);


/* ---------------- SERVER ---------------- */

app.listen(PORT, () => {

  console.log(
    `API: http://localhost:${PORT}`
  );

});