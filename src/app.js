import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// basic configurations. middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173", // Added a default frontend port
    credentials: true,
}))

app.use(express.json({ limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())
// import Routes
import healthCheckRouter from "./routes/healthcheck.routes.js";
app.use("/api/v1/healthcheck", healthCheckRouter);

import authRouter from "./routes/auth.routes.js";
app.use("/api/v1/auth", authRouter);

import projectRouter from "./routes/project.routes.js";
app.use("/api/v1/projects", projectRouter);

import taskRouter from "./routes/task.routes.js";
app.use("/api/v1/projects/:projectId/tasks", taskRouter);

app.get("/", (req, res) => {
    res.send("Welcome to basecampy");
});

app.get("/instagram", (req, res) => {
    res.send("This is an instagram page");
});

export default app;