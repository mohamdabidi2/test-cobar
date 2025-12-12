import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Prisma, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

// Type étendu pour la liste des classes incluant la session
type ListeClasse = Class & { session: { id: number; name: string; status: string } };

// Page de la liste des classes (FR)
const PageListeClasses = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  // Définition des colonnes du tableau des classes
  const colonnes = [
    {
      enTete: "Nom de la classe",
      cle: "name",
    },
    {
      enTete: "Capacité",
      cle: "capacity",
      classeNom: "hidden md:table-cell",
    },
    {
      enTete: "Niveau",
      cle: "gradeId",
      classeNom: "hidden md:table-cell",
    },
    {
      enTete: "Session",
      cle: "session",
      classeNom: "hidden lg:table-cell",
    },
    ...((role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance")
      ? [
        {
          enTete: "Actions",
          cle: "action",
        },
      ]
      : []),
  ];

  // Fonction pour afficher une ligne du tableau des classes
  const afficherLigne = (item: ListeClasse) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.name}</td>
      <td className="hidden md:table-cell">{item.capacity}</td>
      <td className="hidden md:table-cell">{item.gradeId}</td>
      <td className="hidden lg:table-cell">
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${item.session.status === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-700"
            }`}
        >
          {item.session.name}
        </span>
      </td>
      {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
        <td>
          <div className="flex items-center gap-2">
            <FormContainer table="class" type="update" data={item} />
            <FormContainer table="class" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  // Traitement des paramètres de recherche
  const { page, sort, order, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.ClassWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          case "gradeId":
            query.gradeId = parseInt(value);
            break;
          case "sessionId":
            query.sessionId = parseInt(value);
            break;
          default:
            break;
        }
      }
    }
  }

  // Role-scoped visibility
  if (role === "student" && userId) {
    const student = await prisma.student.findUnique({ where: { id: userId }, select: { classId: true } });
    if (student?.classId) query.id = student.classId;
    else query.id = -1 as any;
  } else if (role === "parent" && userId) {
    const children = await prisma.student.findMany({ where: { parentId: userId }, select: { classId: true } });
    const classIds = Array.from(new Set(children.map(c => c.classId).filter(Boolean))) as number[];
    if (classIds.length) query.id = { in: classIds } as any; else query.id = -1 as any;
  }

  // Sorting logic
  let orderBy: Prisma.ClassOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "name":
        orderBy = { name: order as "asc" | "desc" };
        break;
      case "capacity":
        orderBy = { capacity: order as "asc" | "desc" };
        break;
      case "gradeId":
        orderBy = { gradeId: order as "asc" | "desc" };
        break;
      default:
        orderBy = { name: "asc" };
    }
  } else {
    orderBy = { name: "asc" };
  }

  const [donnees, total] = await prisma.$transaction([
    prisma.class.findMany({
      where: query,
      include: {
        session: { select: { id: true, name: true, status: true } },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.class.count({ where: query }),
  ]);

  // Filter options
  const filterOptions = [
    {
      label: "Niveau",
      field: "gradeId",
      type: "select" as const,
      options: Array.from({ length: 12 }, (_, i) => ({
        label: `Niveau ${i + 1}`,
        value: (i + 1).toString(),
      })),
    },
  ];

  // Sort options
  const sortOptions = [
    { label: "Nom (A-Z)", value: "name-asc", field: "name", order: "asc" as const },
    { label: "Nom (Z-A)", value: "name-desc", field: "name", order: "desc" as const },
    { label: "Capacité (croissant)", value: "capacity-asc", field: "capacity", order: "asc" as const },
    { label: "Capacité (décroissant)", value: "capacity-desc", field: "capacity", order: "desc" as const },
    { label: "Niveau (croissant)", value: "grade-asc", field: "gradeId", order: "asc" as const },
    { label: "Niveau (décroissant)", value: "grade-desc", field: "gradeId", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      {/* EN-TÊTE */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Liste des classes
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            {total} classe{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <FilterModal filters={filterOptions} />
            <SortDropdown options={sortOptions} />
            {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && <FormContainer table="class" type="create" />}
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

export default PageListeClasses;
