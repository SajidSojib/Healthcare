import dotenv from "dotenv";
import AppError from "../utils/appError";
import status from "http-status";


interface IENVCONFIG {
  NODE_ENV: string;
  PORT: string;
  DATABASE_URL: string;
  BACKEND_URL: string;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
}

dotenv.config();

const loadEnvVariables = (): IENVCONFIG => {
    const requiredEnvVars = [
        "NODE_ENV",
        "PORT",
        "DATABASE_URL",
        "BACKEND_URL",
        "BETTER_AUTH_SECRET",
        "BETTER_AUTH_URL"
    ];

    requiredEnvVars.forEach((envVar) => {
        if (!process.env[envVar]) {
            throw new AppError(status.INTERNAL_SERVER_ERROR, `Missing required environment variable: ${envVar}`);
        }
    });

    return {
        NODE_ENV: process.env.NODE_ENV as string,
        PORT: process.env.PORT as string,
        DATABASE_URL: process.env.DATABASE_URL as string,
        BACKEND_URL: process.env.BACKEND_URL as string,
        BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET as string,
        BETTER_AUTH_URL: process.env.BETTER_AUTH_URL as string
    };
}


export const envConfig = loadEnvVariables();