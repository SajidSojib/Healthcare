import express, { Application, Request, Response } from "express";
import cors from "cors";
import { indexRoutes } from "./routes";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { notFound } from "./middleware/notFound";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import path from "path";
import { envConfig } from "./config";
import QueryString from "qs";

const app: Application = express();

app.set("query parser", (str: string) => QueryString.parse(str));
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "src/templates"));

app.use(cors({
  origin: [envConfig.FRONTEND_URL, envConfig.BACKEND_URL],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
}))

app.use(express.urlencoded({ extended: true }));

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get("/", (req: Request, res: Response) => {
  res.send("Hello, TypeScript + Express!");
});

app.use("/api", indexRoutes);
app.use("/api/auth", toNodeHandler(auth));


app.use(notFound);
app.use(globalErrorHandler);

export default app;
