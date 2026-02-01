import express from "express";
import cors from "cors";
import pasteRoutes from "./src/routes/paste.routes.js";
import healthRoutes from "./src/routes/health.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/pastes", pasteRoutes);
app.use("/api", healthRoutes);

export default app;
