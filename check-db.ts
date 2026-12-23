import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Check users
  const users = await prisma.user.findMany({
    select: { id: true, email: true, firstName: true, lastName: true },
  });
  console.log('=== USERS ===');
  console.log(JSON.stringify(users, null, 2));

  // Check professor profiles
  const profiles = await prisma.professorProfile.findMany({
    select: { id: true, userId: true, title: true, academicTitle: true },
  });
  console.log('\n=== PROFESSOR PROFILES ===');
  console.log(JSON.stringify(profiles, null, 2));

  // Check programs
  const programs = await prisma.program.findMany({
    select: { id: true, professorId: true, title: true, status: true },
  });
  console.log('\n=== PROGRAMS ===');
  console.log(JSON.stringify(programs, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
