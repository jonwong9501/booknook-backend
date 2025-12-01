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

(the steps below are for windows)

Download latest postgres version here:

https://www.postgresql.org/download/windows/

-  default username is `postgres`
-  create a password

once installed open a terminal and run these commands

`cd "C:\Program Files\PostgreSQL\18\bin"`

replace `<user>` with your postgres username

`.\psql.exe -U <user> -d postgres`

enter the password

`CREATE DATABASE booknook`

`\q`

---

(postgres installation for mac)

`brew install postgresql`(version is up to you)

`brew services start postgresql`

`psql -U <user> -d postgres`

`CREATE DATABASE <database-name>`

`\q`

### .env example

create a .env file and paste the code below and replace `<your-username>` and `<your-password>` with your postgres username and password

`DATABASE_URL="postgresql://<your-username>:<your-password>@localhost:5432/booknook?schema=public`

### Generate Prisma Client

`npx prisma generate`

### Running the server

`npm run dev`

### Open Prisma Studio GUI

`npx prisma studio`
