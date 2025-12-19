import express from 'express'
import cors from 'cors'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { PrismaClient } from './generated/prisma/client.js'

dotenv.config()
const app = express()
const prisma = new PrismaClient()
app.use(express.json())
app.use(
   cors({
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      credentials: true,
   })
)
app.get('/', (req, res) => {
   res.send('first web server endpoint')
})
//Users will be able to register with an email and password
app.post('/register', async (req, res) => {
   const { email, password } = req.body

   //makes sure varchar20 is validated
   if (email.length > 20) {
      return res
         .status(400)
         .json({ error: 'Email cannot exceed 20 characters' })
   }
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

//login post function so that users who have already registered can login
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

//main authentication to verify tokens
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

app.get('/want-to-read', authMiddleware, async (req, res) => {
   const { userId } = req.user

   const wantList = await prisma.bookList.findMany({
      where: {
         userId: userId,
         listType: 'WANT',
      },
      include: {
         book: true,
      },
   })

   res.json(wantList)
})

app.post('/want-to-read', authMiddleware, async (req, res) => {
   const { userId } = req.user
   const { title, author } = req.body

   // Validating title exists, be a string, and not empty
   if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' })
   }

   // Validating title length is less than 50
   if (title.length > 50) {
      return res
         .status(400)
         .json({ error: 'Title must be less than 50 characters ' })
   }

   // Validating author exists, be a string, and not empty
   if (!author || typeof author !== 'string' || author.trim() === '') {
      return res.status(400).json({ error: 'Author is required' })
   }

   // Validating author length is less than 35
   if (author.length > 35) {
      return res
         .status(400)
         .json({ error: 'Author must be less than 35 characters' })
   }

   // If book exists
   let book = await prisma.book.findFirst({
      where: { title, author },
   })

   // If book doesn't exist, create book
   if (!book) {
      book = await prisma.book.create({
         data: {
            author,
            title,
         },
      })
   }

   try {
      const entry = await prisma.bookList.create({
         data: {
            userId,
            bookId: book.id,
            listType: 'WANT',
         },
      })
      res.status(201).json(entry)
   } catch (error) {
      console.log(error)
      res.status(400).json({
         error: 'Book already exists in want-to-read list',
      })
   }
})

//GET endpoint to retrieve one book by bookID
app.get('/books/:bookId', authMiddleware, async (req, res) => {
   const bookId = Number(req.params.bookId)
   const { userId } = req.user

   const book = await prisma.book.findUnique({
      where: {
         id: bookId,
      },
   })

   res.json(book)
})

//GET endpoint to retrieve one book by bookID
app.get('/booklist/:bookId', authMiddleware, async (req, res) => {
   const bookId = Number(req.params.bookId)
   const { userId } = req.usergit

   const bookListing = await prisma.bookList.findMany({
      where: {
         userId: userId,
         bookId: bookId,
      },
   })

   res.json(bookListing)
})

//GET endpoint so users can access finished-reading list
app.get('/finished-reading', authMiddleware, async (req, res) => {
   const { userId } = req.user

   const finishedList = await prisma.bookList.findMany({
      where: {
         userId: userId,
         listType: 'FINISHED',
      },
      include: {
         book: true,
      },
   })

   res.json(finishedList)
})

//POST endpoint so users can add to the finished-reading list
app.post('/finished-reading', authMiddleware, async (req, res) => {
   const { title, author } = req.body
   const { userId } = req.user

   //checks if title is valid
   if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
         error: 'Title is required',
      })
   }

   //checks if title length is less than 50
   if (title.length > 50) {
      return res
         .status(400)
         .json({ error: 'Title must be less than 50 characters ' })
   }

   //checks if author is valid
   if (!author || typeof author !== 'string' || author.trim() === '') {
      return res.status(400).json({
         error: 'Author is required',
      })
   }

   //checks author length is less than 35
   if (author.length > 35) {
      return res
         .status(400)
         .json({ error: 'Author must be less than 35 characters' })
   }

   //checks if book exists in list
   let book = await prisma.book.findFirst({
      where: { title, author },
   })

   //adds book to list if it's not currently in the list
   if (!book) {
      book = await prisma.book.create({
         data: {
            author,
            title,
         },
      })
   }

   try {
      const entry = await prisma.bookList.create({
         data: {
            userId,
            bookId: book.id,
            listType: 'FINISHED',
         },
      })
      res.status(201).json(entry)
   } catch (error) {
      console.log(error)
      res.status(400).json({
         error: 'This book already exists in one of your reading lists',
      })
   }
})

app.delete('/booklist/:bookId', authMiddleware, async (req, res) => {
   const bookId = Number(req.params.bookId)
   const userId = req.user.userId

   try {
      const existingBook = await prisma.bookList.findUnique({
         where: {
            //this is using a composite key the identify what book from which user
            userId_bookId: {
               userId,
               bookId,
            },
         },
      })
      if (!existingBook) {
         return res
            .status(404)
            .json({ error: 'Book not found or not your book.' })
      }

      //Deletes the booklist
      await prisma.bookList.delete({
         where: {
            userId_bookId: {
               userId,
               bookId,
            },
         },
      })

      res.status(204).send()
   } catch (error) {
      res.status(404).json({ error: 'Something went wrong' })
   }
})

app.patch('/booklist/:bookId', authMiddleware, async (req, res) => {
   const bookId = Number(req.params.bookId)
   const { userId } = req.user
   const { listType } = req.body

   // listtype must be of the three types
   if (
      listType !== 'WANT' &&
      listType !== 'READING' &&
      listType !== 'FINISHED'
   ) {
      return res.status(400).json({ error: 'Invalid listType' })
   }


   try {
      const updated = await prisma.bookList.update({
         where: {
            // the same composite key to identify book with user
            userId_bookId: {
               userId,
               bookId,
            },
         },
         data: {
            listType,
         },
         include: {
            book: true,
         },
      })
      // updates the book with same data, changing listType
      res.json({
         id: updated.book.id,
         title: updated.book.title,
         author: updated.book.author,
         listType: updated.listType,
      })
   } catch (error) {
      res.status(400).json({ error: 'Unable to update book list' })
   }
})

app.patch(
   '/finished-reading/:bookId/review',
   authMiddleware,
   async (req, res) => {
      const bookId = Number(req.params.bookId)
      const userId = req.user.userId
      const { review, rating } = req.body

      const entry = await prisma.bookList.findUnique({
         where: {
            userId_bookId: { userId, bookId },
         },
      })

      if (!entry || entry.listType !== 'FINISHED') {
         return res.status(400).json({
            error: 'You can only review finished books.',
         })
      }

      try {
         //check if rating is valid
         if (rating !== undefined) {
            const num = Number(rating)
            if (isNaN(num) || num > 5 || num < 0) {
               res.status(400).json({ error: 'Rating must be between 0 and 5' })
            }
         }

         //check if review is valid
         if (typeof review === 'string' && review.length > 800) {
            res.status(400).json({
               error: 'Review cannot be longer than 800 characters.',
            })
         }

         //update review and rating
         const updatedBook = await prisma.bookList.update({
            where: {
               userId_bookId: { userId, bookId },
            },
            data: {
               review,
               rating,
            },
         })
         res.json(updatedBook)
      } catch (error) {
         console.log(error)
         res.status(400).json({ error: 'Book not found in list.' })
      }
   }
)

//create a currently reading book
app.post('/currently-reading', authMiddleware, async (req, res) => {
   const { userId } = req.user
   const { title, author } = req.body

   // validate title
   if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' })
   }
   if (title.length > 50) {
      return res
         .status(400)
         .json({ error: 'Title must be less than 50 characters' })
   }

   // validate author
   if (!author || typeof author !== 'string' || author.trim() === '') {
      return res.status(400).json({ error: 'Author is required' })
   }
   if (author.length > 35) {
      return res
         .status(400)
         .json({ error: 'Author must be less than 35 characters' })
   }

   // check if book already exists
   let book = await prisma.book.findFirst({
      where: { title, author },
   })

   // create the book if not found
   if (!book) {
      book = await prisma.book.create({
         data: { title, author },
      })
   }

   try {
      const entry = await prisma.bookList.create({
         data: {
            userId,
            bookId: book.id,
            listType: 'READING',
         },
      })

      res.status(201).json(entry)
   } catch (error) {
      console.log(error)
      res.status(400).json({
         error: 'Book already exists in currently reading list',
      })
   }
})

app.get('/currently-reading', authMiddleware, async (req, res) => {
   const { userId } = req.user

   const readingList = await prisma.bookList.findMany({
      where: {
         userId: userId,
         listType: 'READING',
      },
      include: {
         book: true,
      },
   })

   res.json(readingList)
})

app.listen(8000, () => {
   console.log('server is now running on localhost:8000')
})
