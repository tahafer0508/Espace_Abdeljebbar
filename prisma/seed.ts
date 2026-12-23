import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@professeur-abdeljebar.com' }
  });

  let userId: string;

  if (existingAdmin) {
    console.log('✅ Admin account already exists');
    userId = existingAdmin.id;
  } else {
    // Create default super admin user
    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    const user = await prisma.user.create({
      data: {
        email: 'admin@professeur-abdeljebar.com',
        passwordHash: hashedPassword,
        firstName: 'أحمد',
        lastName: 'المتدرب',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        emailVerified: true,
      },
    });

    userId = user.id;
    console.log('✅ Admin account created successfully');
    console.log('📧 Email: admin@professeur-abdeljebar.com');
    console.log('🔑 Password: Admin@123');
  }

  // Create or get ProfessorProfile for this user
  let profile = await prisma.professorProfile.findUnique({
    where: { userId: userId }
  });

  if (!profile) {
    profile = await prisma.professorProfile.create({
      data: {
        userId: userId,
        title: 'Dr.',
        academicTitle: 'Senior Professor',
        specialization: 'Linguistics and Education',
        institution: 'Al-Qarawiyyin University',
        shortBio: 'Researcher in linguistics, education, and language acquisition.',
        longBio: 'Experienced researcher and educator with over 15 years of experience in linguistics, education, and language acquisition. Published extensively in peer-reviewed journals.',
      },
    });
    console.log('✅ Professor Profile created');
  } else {
    console.log('✅ Professor Profile already exists');
  }

  console.log('\n=== Database Seed Complete ===');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
