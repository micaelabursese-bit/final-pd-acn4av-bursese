// Datos iniciales: los mismos que tenía hardcodeados el frontend del TP.
// Se ejecuta con: npx prisma db seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const fecha = (iso) => new Date(`${iso}T00:00:00.000Z`);

async function main() {
  // Se limpia todo para que el seed se pueda correr más de una vez
  await prisma.bitacora.deleteMany();
  await prisma.metrica.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.piloto.deleteMany();
  await prisma.carrera.deleteMany();
  await prisma.clasificacion.deleteMany();

  const agustin = await prisma.piloto.create({
    data: {
      nombre: "Agustín Rincón",
      equipo: "Maggio Kart",
      categoria: "General Livianos",
      competencia: "ProKart",
      posicion: 1,
      puntos: 201,
      podios: 4,
      carrerasTotales: 6,
      carrerasCorridas: 4,
      edad: 25,
      peso: 70,
      altura: 175,
      foto: "img/agustin.jpg",
    },
  });

  await prisma.usuario.createMany({
    data: [
      {
        nombre: "Dueño Maggio Kart",
        usuario: "admin",
        password: await bcrypt.hash("admin123", 10),
        rol: "admin",
        foto: "img/admin.png",
      },
      {
        nombre: "Agustín Rincón",
        usuario: "agustin",
        password: await bcrypt.hash("agus123", 10),
        rol: "corredor",
        pilotoId: agustin.id,
      },
    ],
  });

  await prisma.metrica.createMany({
    data: [
      {
        pilotoId: agustin.id,
        fecha: fecha("2026-09-13"),
        circuito: "Circuito de ejemplo",
        vueltas: [52.8, 52.3, 52.1, 51.9, 52.0, 51.8, 52.2],
        tempMotor: [78, 82, 85, 87, 88, 89, 90],
      },
      {
        pilotoId: agustin.id,
        fecha: fecha("2026-09-27"),
        circuito: "Circuito de ejemplo",
        vueltas: [50.87, 48.78, 48.5, 48.3, 48.6, 48.2, 48.0, 47.95],
        tempMotor: [76, 80, 84, 86, 87, 88, 88, 89],
      },
    ],
  });

  await prisma.bitacora.create({
    data: {
      pilotoId: agustin.id,
      fecha: fecha("2026-09-27"),
      tipoSesion: "Carrera",
      comentario: "Buen ritmo en las últimas vueltas, el kart se sentía estable.",
    },
  });

  await prisma.carrera.createMany({
    data: [
      { nombre: "Fecha 5 · ProKart", circuito: "Circuito de ejemplo", fecha: fecha("2026-11-15") },
      { nombre: "Fecha 6 · ProKart", circuito: "Circuito de ejemplo", fecha: fecha("2027-03-14") },
    ],
  });

  await prisma.clasificacion.createMany({
    data: [
      { nombre: "Agustín Rincón", equipo: "Maggio Kart", puntos: 201 },
      { nombre: "Mateo Ibarra", equipo: "Equipo A", puntos: 186 },
      { nombre: "Lucas Ferrante", equipo: "Equipo B", puntos: 171 },
      { nombre: "Tomás Quiroga", equipo: "Equipo C", puntos: 150 },
    ],
  });

  console.log("Datos iniciales cargados: admin/admin123 y agustin/agus123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
