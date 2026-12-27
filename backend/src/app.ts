import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/healthRoutes.js";

export const app = express();

app.use(express.json());
app.use("/api", healthRouter);
app.use((_request, response) => {
  response.status(404).json({
    status: "error",
    message: "Route not found.",
  });
});
app.use(errorHandler);
