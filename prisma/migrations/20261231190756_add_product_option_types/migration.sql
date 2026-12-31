-- AlterEnum
ALTER TYPE "OptionType" ADD VALUE 'FLAVOR';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "optionTypes" "OptionType"[] DEFAULT ARRAY[]::"OptionType"[];
