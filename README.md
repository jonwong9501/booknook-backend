# BookNook Backend

Backend repository for BookNook using Express and Prisma ORM

# Developer First Time Setup

### Clone the repo

`git clone https://github.com/jonwong9501/booknook-backend.git`\
\
`cd booknook-backend`

### Installation

`npm install`

### Create local postgres database

start services -> `psql -U <user> -d postgres` -> `CREATE DATABASE <database-name>` -> \q

### .env example

using postgresql for local development\
`DATABASE_URL="postgresql://<your-username>:<your-password>@localhost:5432/<database-name>?schema=public"`

### Generate Prisma Client

`npx prisma generate`

### Running the server

`npm run dev`

### Open Prisma Studio GUI

`npx prisma studio`
