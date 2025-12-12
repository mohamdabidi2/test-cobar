import { PrismaClient, UserSex } from "@prisma/client";
import { clerkClient } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

type AppRole =
  | "admin"
  | "director"
  | "school-manager"
  | "teacher"
  | "student"
  | "parent"
  | "finance"
  | "administration";

interface SeedUser {
  username: string;
  password: string;
  role: AppRole;
  name: string;
  surname: string;
  email: string;
}

// 20 utilisateurs tunisiens couvrant tous les rôles applicatifs
const SEED_USERS: SeedUser[] = [
  // Admin
  {
    username: "admin.mohamed.benali",
    password: "Tn@2024-Admin1",
    role: "admin",
    name: "Mohamed",
    surname: "Ben Ali",
    email: "mohamed.benali@ecole.tn",
  },
  {
    username: "admin.salma.trabelsi",
    password: "Tn@2024-Admin2",
    role: "admin",
    name: "Salma",
    surname: "Trabelsi",
    email: "salma.trabelsi@ecole.tn",
  },
  // Director
  {
    username: "directeur.ahmed.gharsalli",
    password: "Tn@2024-Dir1",
    role: "director",
    name: "Ahmed",
    surname: "Gharsalli",
    email: "ahmed.gharsalli@ecole.tn",
  },
  {
    username: "directrice.nesrine.chaabane",
    password: "Tn@2024-Dir2",
    role: "director",
    name: "Nesrine",
    surname: "Chaabane",
    email: "nesrine.chaabane@ecole.tn",
  },
  // School manager
  {
    username: "manager.hatem.mezghani",
    password: "Tn@2024-Mgr1",
    role: "school-manager",
    name: "Hatem",
    surname: "Mezghani",
    email: "hatem.mezghani@ecole.tn",
  },
  // Finance
  {
    username: "finance.imen.benammar",
    password: "Tn@2024-Fin1",
    role: "finance",
    name: "Imen",
    surname: "Ben Ammar",
    email: "imen.benammar@ecole.tn",
  },
  {
    username: "finance.chokri.mansour",
    password: "Tn@2024-Fin2",
    role: "finance",
    name: "Chokri",
    surname: "Mansour",
    email: "chokri.mansour@ecole.tn",
  },
  // Administration
  {
    username: "administ.hend.belhadj",
    password: "Tn@2024-Adm1",
    role: "administration",
    name: "Hend",
    surname: "Bel Hadj",
    email: "hend.belhadj@ecole.tn",
  },
  {
    username: "administ.rafik.khelifa",
    password: "Tn@2024-Adm2",
    role: "administration",
    name: "Rafik",
    surname: "Khelifa",
    email: "rafik.khelifa@ecole.tn",
  },
  // Teachers
  {
    username: "prof.sami.benfarhat",
    password: "Tn@2024-Teach1",
    role: "teacher",
    name: "Sami",
    surname: "Ben Farhat",
    email: "sami.benfarhat@ecole.tn",
  },
  {
    username: "prof.mouna.bencheikh",
    password: "Tn@2024-Teach2",
    role: "teacher",
    name: "Mouna",
    surname: "Ben Cheikh",
    email: "mouna.bencheikh@ecole.tn",
  },
  {
    username: "prof.riadh.jebali",
    password: "Tn@2024-Teach3",
    role: "teacher",
    name: "Riadh",
    surname: "Jebali",
    email: "riadh.jebali@ecole.tn",
  },
  {
    username: "prof.syrine.ayari",
    password: "Tn@2024-Teach4",
    role: "teacher",
    name: "Syrine",
    surname: "Ayari",
    email: "syrine.ayari@ecole.tn",
  },
  // Parents
  {
    username: "parent.ali.laabidi",
    password: "Tn@2024-Parent1",
    role: "parent",
    name: "Ali",
    surname: "Laabidi",
    email: "ali.laabidi@gmail.com",
  },
  {
    username: "parent.rahma.benrejeb",
    password: "Tn@2024-Parent2",
    role: "parent",
    name: "Rahma",
    surname: "Ben Rejeb",
    email: "rahma.benrejeb@gmail.com",
  },
  {
    username: "parent.walid.jlassi",
    password: "Tn@2024-Parent3",
    role: "parent",
    name: "Walid",
    surname: "Jlassi",
    email: "walid.jlassi@gmail.com",
  },
  {
    username: "parent.sana.kania",
    password: "Tn@2024-Parent4",
    role: "parent",
    name: "Sana",
    surname: "Kania",
    email: "sana.kania@gmail.com",
  },
  // Students
  {
    username: "eleve.youssef.benamor",
    password: "Tn@2024-Stud1",
    role: "student",
    name: "Youssef",
    surname: "Ben Amor",
    email: "youssef.benamor@eleve.tn",
  },
  {
    username: "eleve.sarah.mhiri",
    password: "Tn@2024-Stud2",
    role: "student",
    name: "Sarah",
    surname: "Mhiri",
    email: "sarah.mhiri@eleve.tn",
  },
  {
    username: "eleve.aziz.krichene",
    password: "Tn@2024-Stud3",
    role: "student",
    name: "Aziz",
    surname: "Krichene",
    email: "aziz.krichene@eleve.tn",
  },
  {
    username: "eleve.meriem.benjemaa",
    password: "Tn@2024-Stud4",
    role: "student",
    name: "Meriem",
    surname: "Ben Jemaa",
    email: "meriem.benjemaa@eleve.tn",
  },
];

async function main() {
  if (!process.env.CLERK_SECRET_KEY) {
    console.log("❌ CLERK_SECRET_KEY non défini. Seed Clerk/Tunisie ignoré.");
    return;
  }

  console.log("🔄 Création des 20 utilisateurs tunisiens (Clerk + base)...");

  // Vérifier / créer au moins un niveau et une classe pour les élèves
  let anyGrade = await prisma.grade.findFirst();
  if (!anyGrade) {
    anyGrade = await prisma.grade.create({ data: { level: 1 } });
    console.log("ℹ️ Aucun niveau trouvé, création du niveau 1.");
  }

  let anyClass = await prisma.class.findFirst();
  if (!anyClass) {
    anyClass = await prisma.class.create({
      data: {
        name: "1A",
        gradeId: anyGrade.id,
        capacity: 30,
      },
    });
    console.log("ℹ️ Aucune classe trouvée, création de la classe 1A.");
  }

  // Maps pour récupérer les IDs Clerk des parents (pour les élèves)
  const parentClerkByUsername: Record<string, string> = {};

  for (const userDef of SEED_USERS) {
    // Vérifier si l'utilisateur Clerk existe déjà (par email) pour éviter les doublons
    // Vérifier si un utilisateur avec cet email existe déjà dans Clerk
    try {
      const existingResp = await clerkClient.users.getUserList({
        emailAddress: [userDef.email],
      });
      const existingUsers = (existingResp as any).data ?? [];
      if (existingUsers.length > 0) {
        const existingUser = existingUsers[0];
        console.log(`⚠️ Utilisateur déjà existant dans Clerk, ignoré: ${userDef.email}`);
        if (userDef.role === "parent") {
          parentClerkByUsername[userDef.username] = existingUser.id;
        }
        continue;
      }
    } catch {
      // Si la vérification échoue, on tentera juste la création ci‑dessous.
    }

    const clerkUser = await clerkClient.users.createUser({
      // Clerk n'autorise que lettres, chiffres, '-' et '_' dans le username
      username: userDef.username.replace(/\./g, "_"),
      password: userDef.password,
      firstName: userDef.name,
      lastName: userDef.surname,
      emailAddress: [userDef.email],
      publicMetadata: { role: userDef.role },
    });

    console.log(`✅ Clerk user créé: ${userDef.role} - ${userDef.email}`);

    // Création dans la base selon le rôle
    if (userDef.role === "parent") {
      parentClerkByUsername[userDef.username] = clerkUser.id;
      try {
        await prisma.parent.create({
          data: {
            id: clerkUser.id,
            username: userDef.username,
            name: userDef.name,
            surname: userDef.surname,
            email: userDef.email,
            phone: null,
            address: "Avenue Habib Bourguiba, Tunis",
          },
        });
      } catch (e: any) {
        console.log(
          `⚠️ Parent déjà existant ou conflit d'unicité pour ${userDef.email}, on continue.`
        );
      }
    } else if (userDef.role === "teacher") {
      // Création des enseignants (phone nullable pour éviter les conflits)
      try {
        await prisma.teacher.create({
          data: {
            id: clerkUser.id,
            username: userDef.username,
            name: userDef.name,
            surname: userDef.surname,
            email: userDef.email,
            phone: null,
            address: "Rue de l'Éducation, Tunis",
            sex: UserSex.MALE,
            birthday: new Date("1985-01-15"),
          },
        });
      } catch (e: any) {
        console.log(
          `⚠️ Enseignant déjà existant ou conflit d'unicité pour ${userDef.email}, on continue.`
        );
      }
    } else if (userDef.role === "student") {
      // on affecte les élèves au premier parent disponible (ou au hasard) si possible
      const parentUsernames = Object.keys(parentClerkByUsername);
      const parentId =
        parentUsernames.length > 0
          ? parentClerkByUsername[parentUsernames[Math.floor(Math.random() * parentUsernames.length)]]
          : "parent1";

      await prisma.student.create({
        data: {
          id: clerkUser.id,
          username: userDef.username,
          name: userDef.name,
          surname: userDef.surname,
          email: userDef.email,
          phone: "+216 22 000 000",
          address: "Cité Ennasr, Ariana",
          sex: UserSex.MALE,
          birthday: new Date("2010-09-15"),
          parentId,
          gradeId: anyGrade.id,
          classId: anyClass.id,
        },
      });
    } else if (userDef.role === "finance" || userDef.role === "administration") {
      // Création dans StaffUser (phone nullable pour éviter les conflits d'unicité)
      try {
        await prisma.staffUser.create({
          data: {
            username: userDef.username,
            name: userDef.name,
            surname: userDef.surname,
            email: userDef.email,
            phone: null,
            img: null,
            salary: 2200,
            role: userDef.role === "finance" ? "FINANCE" : "ADMINISTRATION",
            clerkId: clerkUser.id,
          },
        });
      } catch (e: any) {
        console.log(
          `⚠️ StaffUser déjà existant ou conflit d'unicité pour ${userDef.email}, on continue.`
        );
      }
    } else {
      // admin, director, school-manager : uniquement dans Clerk (contrôle d'accès)
    }
  }

  console.log("🎉 Seed des 20 utilisateurs tunisiens terminé.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


