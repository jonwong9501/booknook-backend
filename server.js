import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { PrismaClient } from "./generated/prisma/client.js";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
app.get("/", (req, res) => {
   res.send("first web server endpoint");
});

app.get("/want-to-read", async (req, res) => {
   const books = await prisma.book.findMany();
   res.json(books);
});

app.listen(8000, () => {
   console.log("server is now running on localhost:8000");
});
