/*
  Warnings:

  - You are about to drop the column `basePrice` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `extraPrice` on the `OrderItemOption` table. All the data in the column will be lost.
  - Made the column `productName` on table `OrderItem` required. This step will fail if there are existing NULL values in that column.
  - Made the column `type` on table `OrderItemOption` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "basePrice",
ADD COLUMN     "price" INTEGER,
ALTER COLUMN "productName" SET NOT NULL;

-- AlterTable
ALTER TABLE "OrderItemOption" DROP COLUMN "extraPrice",
ALTER COLUMN "type" SET NOT NULL;
