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

app.post('/register', async (req, res) => {
  const { email, password } = req.body

  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' })
  }

  const hashed = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: { email, password: hashed },
  })
  res.json(user)
})

app.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await prisma.user.findUnique({ where: { email: email } })
  if (!user) {
    return res.status(401).json({ error: 'User not found' })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) return res.status(401).json({ error: 'Invalid password' })

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  })
  res.json({ token })
})

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: 'No token found' })

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    console.log(req.user)
    next()
  } catch (error) {
    console.log(error)
    res.status(401).json({ error: 'Invalid token' })
  }
}

app.get("/want-to-read", authMiddleware, async (req, res) => {
   const userId = req.user.userId
   const books = await prisma.book.findMany({
      where: {userId: userId },
   });
   res.json(books);
});

app.listen(8000, () => {
   console.log("server is now running on localhost:8000");
});

//create a currently reading book 
app.post("/currently-reading", authMiddleware,async(req,res)=>{
  const userId = req.user.userId;
  const {title, author} = req.body;

  try{
    const book = await prisma.books.create({
      data:{
        title,
        author,
        userId: userId,
      },
    });
    res.json(book);
  }catch(error){
    res.status(500).json({error:"Error creating currently reading book"});
  }
});

//Get all currently reading books

app.get("/currently-reading", authMiddleware,async(req,res)=>{
  const userId =req.user.userId;

  try{
    const books = await prisma.books.findMany({
      where: {userId: userId},
    });
    res.json(books);
  }catch(error){
    res.status(500).json({error: "Error getting currently reading books"});
  }
});