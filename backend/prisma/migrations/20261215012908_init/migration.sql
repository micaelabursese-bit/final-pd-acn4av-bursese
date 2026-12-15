-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('admin', 'corredor');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'corredor',
    "foto" TEXT,
    "pilotoId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Piloto" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "equipo" TEXT NOT NULL DEFAULT 'Maggio Kart',
    "categoria" TEXT NOT NULL DEFAULT 'Sin definir',
    "competencia" TEXT NOT NULL DEFAULT 'Sin definir',
    "posicion" INTEGER NOT NULL DEFAULT 0,
    "puntos" INTEGER NOT NULL DEFAULT 0,
    "podios" INTEGER NOT NULL DEFAULT 0,
    "carrerasTotales" INTEGER NOT NULL DEFAULT 6,
    "carrerasCorridas" INTEGER NOT NULL DEFAULT 0,
    "edad" INTEGER,
    "peso" DOUBLE PRECISION,
    "altura" INTEGER,
    "foto" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Piloto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Metrica" (
    "id" SERIAL NOT NULL,
    "pilotoId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "circuito" TEXT NOT NULL,
    "vueltas" DOUBLE PRECISION[],
    "tempMotor" DOUBLE PRECISION[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Metrica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bitacora" (
    "id" SERIAL NOT NULL,
    "pilotoId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "tipoSesion" TEXT NOT NULL,
    "comentario" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bitacora_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carrera" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "circuito" TEXT NOT NULL,
    "fecha" DATE NOT NULL,

    CONSTRAINT "Carrera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Clasificacion" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "equipo" TEXT NOT NULL,
    "puntos" INTEGER NOT NULL,

    CONSTRAINT "Clasificacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_usuario_key" ON "Usuario"("usuario");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_pilotoId_fkey" FOREIGN KEY ("pilotoId") REFERENCES "Piloto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Metrica" ADD CONSTRAINT "Metrica_pilotoId_fkey" FOREIGN KEY ("pilotoId") REFERENCES "Piloto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bitacora" ADD CONSTRAINT "Bitacora_pilotoId_fkey" FOREIGN KEY ("pilotoId") REFERENCES "Piloto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
