import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { PrismaClient } from "/generated/prisma/client.js";

dotenv.config();

const app = express();

app.listen(8000, () => {
   console.log("server is now running on localhost:8000");
});
