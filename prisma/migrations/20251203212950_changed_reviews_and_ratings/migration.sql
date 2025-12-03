/*
  Warnings:

  - You are about to drop the column `rating` on the `Book` table. All the data in the column will be lost.
  - You are about to drop the column `review` on the `Book` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Book" DROP COLUMN "rating",
DROP COLUMN "review";

-- AlterTable
ALTER TABLE "BookList" ADD COLUMN     "rating" DECIMAL(65,30),
ADD COLUMN     "review" TEXT;
