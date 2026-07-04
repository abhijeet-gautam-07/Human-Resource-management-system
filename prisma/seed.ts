import { PrismaClient, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

// Dev seed. Creates a demo Company + first Admin (mirrors the sign-up flow) plus
// a couple of departments/branches. Run with: npm run db:seed
const db = new PrismaClient();

function twoLetters(v: string) {
  return v.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase().padEnd(2, "X");
}

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@hms.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "Admin1234";
  const companyName = process.env.SEED_COMPANY_NAME ?? "Acme Corp";
  const firstName = "System";
  const lastName = "Admin";

  const passwordHash = await bcrypt.hash(password, 12);
  const initials = twoLetters(companyName);
  const joinYear = new Date().getFullYear();
  const loginId = `${initials}${twoLetters(firstName)}${twoLetters(lastName)}${joinYear}0001`;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists — skipping.`);
    return;
  }

  const company = await db.company.create({ data: { name: companyName, initials } });
  await db.department.createMany({
    data: [
      { companyId: company.id, name: "Engineering" },
      { companyId: company.id, name: "Human Resources" },
      { companyId: company.id, name: "Finance" },
    ],
  });
  await db.branch.createMany({
    data: [
      { companyId: company.id, name: "Head Office" },
      { companyId: company.id, name: "Remote" },
    ],
  });

  const user = await db.user.create({
    data: {
      email,
      loginId,
      passwordHash,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      mustChangePassword: false,
      emailVerified: new Date(),
      employee: {
        create: { companyId: company.id, firstName, lastName, hireDate: new Date(), joinYear, joinSerial: 1 },
      },
    },
  });

  console.log(`Seeded company "${companyName}" and admin ${user.email} (Login ID: ${loginId}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
