import express from "express";
import morgan from "morgan";
import cors from "cors";
import { connectDatabase } from "./config/database";
import { env } from "./config/environment";
import { errorHandler } from "./middlewares/errorHandler";
import routes from "./routes";

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", routes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log("Payment System Backend");
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Frontend: ${env.FRONTEND_URL}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
