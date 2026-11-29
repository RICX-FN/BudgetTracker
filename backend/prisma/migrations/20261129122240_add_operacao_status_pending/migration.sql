-- AlterTable
ALTER TABLE "Operacao" ADD COLUMN     "dataEfetivacao" TIMESTAMP(3),
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'concluida';
