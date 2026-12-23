import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const programs = await prisma.program.findMany({ select: { id: true, title: true, status: true, type: true, createdAt: true } });
  console.log('=== PROGRAMS ===');
  programs.forEach(p => console.log(`${p.id} | ${p.status} | ${p.title} | ${p.createdAt.toISOString().slice(0,10)}`));
  const pubs = await prisma.publication.findMany({ select: { id: true, title: true, status: true, type: true, createdAt: true } });
  console.log('\n=== PUBLICATIONS ===');
  pubs.forEach(p => console.log(`${p.id} | ${p.status} | ${p.type} | ${p.title} | ${p.createdAt.toISOString().slice(0,10)}`));
  const news = await prisma.news.findMany({ select: { id: true, title: true, status: true } });
  console.log('\n=== NEWS ===');
  news.forEach(n => console.log(`${n.id} | ${n.status} | ${n.title}`));
  await prisma.$disconnect();
}
main().catch(e => { console.error(e); process.exit(1); });
