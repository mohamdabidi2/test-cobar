import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Assignment, Class, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

// Type pour la liste des devoirs incluant le cours, la matière, la classe et l'enseignant associés
type ListeDevoir = Assignment & {
  lesson: {
    subject: Subject;
    class: Class;
    teacher: Teacher;
  };
};

// Page de la liste des devoirs (FR)
const PageListeDevoirs = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {

  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  // Colonnes du tableau des devoirs
  const colonnes = [
    {
      enTete: "Nom de la matière",
      cle: "name",
    },
    {
      enTete: "Classe",
      cle: "class",
    },
    {
      enTete: "Enseignant",
      cle: "teacher",
      classeNom: "hidden md:table-cell",
    },
    {
      enTete: "Date limite",
      cle: "dueDate",
      classeNom: "hidden md:table-cell",
    },
    ...(role === "admin" || role === "teacher"
      ? [
        {
          enTete: "Actions",
          cle: "action",
        },
      ]
      : []),
  ];

  // Fonction d'affichage d'une ligne du tableau des devoirs
  const afficherLigne = (item: ListeDevoir) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.lesson.subject.name}</td>
      <td>{item.lesson.class.name}</td>
      <td className="hidden md:table-cell">
        {item.lesson.teacher.name + " " + item.lesson.teacher.surname}
      </td>
      <td className="hidden md:table-cell">
        {new Intl.DateTimeFormat("fr-FR").format(item.dueDate)}
      </td>
      {(role === "admin" || role === "teacher") && (
        <td>
          <div className="flex items-center gap-2">
            <FormContainer table="assignment" type="update" data={item} />
            <FormContainer table="assignment" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  const { page, sort, order, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // Conditions via paramètres d'URL

  const query: Prisma.AssignmentWhereInput = {};

  query.lesson = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "classId":
            query.lesson.classId = parseInt(value);
            break;
          case "teacherId":
            query.lesson.teacherId = value;
            break;
          case "search":
            query.lesson.subject = {
              name: { contains: value, mode: "insensitive" },
            };
            break;
          default:
            break;
        }
      }
    }
  }

  // Conditions selon le rôle

  switch (role) {
    case "admin":
      break;
    case "teacher":
      query.lesson.teacherId = currentUserId!;
      break;
    case "student":
      query.lesson.class = {
        students: {
          some: {
            id: currentUserId!,
          },
        },
      };
      break;
    case "parent":
      query.lesson.class = {
        students: {
          some: {
            parentId: currentUserId!,
          },
        },
      };
      break;
    default:
      break;
  }

  // Sorting logic
  let orderBy: Prisma.AssignmentOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "dueDate":
        orderBy = { dueDate: order as "asc" | "desc" };
        break;
      case "subject":
        orderBy = { lesson: { subject: { name: order as "asc" | "desc" } } };
        break;
      default:
        orderBy = { dueDate: "desc" };
    }
  } else {
    orderBy = { dueDate: "desc" };
  }

  const [donnees, count] = await prisma.$transaction([
    prisma.assignment.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            subject: { select: { name: true } },
            teacher: { select: { name: true, surname: true } },
            class: { select: { name: true } },
          },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.assignment.count({ where: query }),
  ]);
  const sortOptions = [
    { label: "Date limite (récent)", value: "date-desc", field: "dueDate", order: "desc" as const },
    { label: "Date limite (ancien)", value: "date-asc", field: "dueDate", order: "asc" as const },
    { label: "Matière (A-Z)", value: "subject-asc", field: "subject", order: "asc" as const },
    { label: "Matière (Z-A)", value: "subject-desc", field: "subject", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      {/* EN-TÊTE */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Tous les devoirs à la maison
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{count} devoir{count > 1 ? 's' : ''} trouvé{count > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <SortDropdown options={sortOptions} />
            {(role === "admin" || role === "teacher") && (
              <FormContainer table="assignment" type="create" />
            )}
          </div>
        </div>
      </div>
      {/* LISTE */}
      <Table colonnes={colonnes} afficherLigne={afficherLigne} donnees={donnees} />
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default PageListeDevoirs;
