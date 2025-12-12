import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

// Type pour la liste des matières incluant les enseignants
type ListeMatiere = Subject & { teachers: Teacher[] };

// Page de la liste des matières (FR)
const PageListeMatieres = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  // Définition des colonnes du tableau de matières
  const colonnes = [
    {
      enTete: "Nom de la matière",
      cle: "name",
    },
    {
      enTete: "Enseignants",
      cle: "teachers",
      classeNom: "hidden md:table-cell",
    },
    {
      enTete: "Actions",
      cle: "action",
    },
  ];

  // Fonction pour afficher une ligne du tableau de matières
  const afficherLigne = (item: ListeMatiere) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.name}</td>
      <td className="hidden md:table-cell">
        {item.teachers.map((teacher) => teacher.name).join(", ")}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
            <>
              <FormContainer table="subject" type="update" data={item} />
              <FormContainer table="subject" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, sort, order, ...autresParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Construction des filtres depuis les paramètres d'URL
  const query: Prisma.SubjectWhereInput = {};

  if (autresParams) {
    for (const [key, value] of Object.entries(autresParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  // Role-scoped filtering
  if (role === 'teacher' && userId) {
    query.teachers = { some: { id: userId } } as any;
  } else if (role === 'student' && userId) {
    const student = await prisma.student.findUnique({ where: { id: userId }, select: { classId: true } });
    if (student?.classId) {
      query.lessons = { some: { classId: student.classId } } as any;
    } else {
      query.id = -1 as any;
    }
  } else if (role === 'parent' && userId) {
    const children = await prisma.student.findMany({ where: { parentId: userId }, select: { classId: true } });
    const classIds = Array.from(new Set(children.map(c => c.classId).filter(Boolean))) as number[];
    if (classIds.length) query.lessons = { some: { classId: { in: classIds } as any } } as any; else query.id = -1 as any;
  }

  // Sorting logic
  let orderBy: Prisma.SubjectOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "name":
        orderBy = { name: order as "asc" | "desc" };
        break;
      default:
        orderBy = { name: "asc" };
    }
  } else {
    orderBy = { name: "asc" };
  }

  // Récupération des matières et du nombre total
  const [donnees, total] = await prisma.$transaction([
    prisma.subject.findMany({
      where: query,
      include: {
        teachers: true,
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.subject.count({ where: query }),
  ]);

  // Sort options
  const sortOptions = [
    { label: "Nom (A-Z)", value: "name-asc", field: "name", order: "asc" as const },
    { label: "Nom (Z-A)", value: "name-desc", field: "name", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      {/* EN-TÊTE */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Toutes les matières
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            {total} matière{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <SortDropdown options={sortOptions} />
            {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
              <FormContainer table="subject" type="create" />
            )}
          </div>
        </div>
      </div>
      {/* LISTE */}
      <Table colonnes={colonnes} afficherLigne={afficherLigne} donnees={donnees} />
      {/* PAGINATION */}
      <Pagination page={p} count={total} />
    </div>
  );
};

export default PageListeMatieres;
