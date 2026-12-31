/*
  Warnings:

  - You are about to drop the column `extraPrice` on the `Option` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `ProductSize` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Option" DROP COLUMN "extraPrice";

-- AlterTable
ALTER TABLE "ProductSize" DROP COLUMN "price";
