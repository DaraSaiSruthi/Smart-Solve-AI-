const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding full database...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // --- USERS ---
  const userData = [
    { name: 'Sudhakar', email: 'sudhakar@gmail.com', role: 'user' },
    { name: 'Rahul Sharma', email: 'rahul@gmail.com', role: 'user' },
    { name: 'Priya Singh', email: 'priya@gmail.com', role: 'user' },
    { name: 'Amit Kumar', email: 'amit@gmail.com', role: 'user' },
    { name: 'Neha Verma', email: 'neha@gmail.com', role: 'user' },
    { name: 'Admin User', email: 'admin@gmail.com', role: 'admin' },
    { name: 'Ramesh Kumar', email: 'ramesh@gmail.com', role: 'expert' }
  ];

  const users = [];

  for (const u of userData) {
    const createdUser = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { 
        ...u, 
        password: hashedPassword,
        phone: "9999999999"
      }
    });
    users.push(createdUser);
  }

  const sudhakar = users.find(u => u.name === 'Sudhakar');
  const priya = users.find(u => u.name === 'Priya Singh');

  // --- EXPERTS ---
  const expertData = [
    { name: 'Ramesh Kumar', email: 'ramesh@gmail.com', skill_area: 'Plumbing Specialist', rating: 4.9, sessions: 156, status: 'active' },
    { name: 'Suresh Sharma', email: 'suresh@gmail.com', skill_area: 'Electrical Specialist', rating: 4.7, sessions: 95, status: 'active' },
    { name: 'Vijay Patel', email: 'vijay@gmail.com', skill_area: 'Plumbing Specialist', rating: 4.8, sessions: 200, status: 'active' },
    { name: 'Amit Singh', email: 'amitsingh@gmail.com', skill_area: 'HVAC Specialist', rating: 4.5, sessions: 78, status: 'disabled' },
    { name: 'Raj Verma', email: 'raj@gmail.com', skill_area: 'Carpentry Specialist', rating: 4.6, sessions: 45, status: 'active' }
  ];

  for (const e of expertData) {
    await prisma.expert.upsert({
      where: { email: e.email },
      update: {},
      create: { ...e, availability: true }
    });
  }

  // --- DIAGNOSES ---
  await prisma.diagnosis.create({
    data: {
      userId: sudhakar.id,
      title: 'Water leak detection',
      risk_level: 'High',
      status: 'Pending',
      description: 'Water leaking from under the kitchen sink'
    }
  });

  await prisma.diagnosis.create({
    data: {
      userId: sudhakar.id,
      title: 'Electrical circuit issue',
      risk_level: 'Medium',
      status: 'Resolved'
    }
  });

  // --- SUPPORT ISSUES ---
  await prisma.supportIssue.createMany({
    data: [
      { userId: sudhakar.id, subject: 'Payment failed', message: 'Tried to pay for consultation but it failed.', status: 'open' },
      { userId: priya.id, subject: 'App not loading', message: 'The dashboard is taking too long to load.', status: 'in progress' }
    ]
  });

  // --- SYSTEM ACTIVITY ---
  await prisma.systemActivity.createMany({
    data: [
      { userId: sudhakar.id, description: 'New user registered: Sudhakar' },
      { userId: sudhakar.id, description: 'Expert request from Vijay Patel' },
      { userId: sudhakar.id, description: 'New support issue: Payment failed' }
    ]
  });

  console.log('Database fully seeded successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());