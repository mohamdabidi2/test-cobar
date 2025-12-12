import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Exam, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

// Type pour la liste d'examens incluant la leçon, la matière, la classe et l'enseignant associés
type ListeExamen = Exam & {
  lesson: {
    subject: Subject;
    class: Class;
    teacher: Teacher;
  };
};

const PageListeExamens = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  // Définition des colonnes du tableau des examens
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
      enTete: "Date",
      cle: "date",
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

  // Fonction d'affichage d'une ligne du tableau d'examens
  const afficherLigne = (item: ListeExamen) => (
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
        {new Intl.DateTimeFormat("fr-FR").format(item.startTime)}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {(role === "admin" || role === "teacher") && (
            <>
              <FormContainer table="exam" type="update" data={item} />
              <FormContainer table="exam" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, sort, order, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Construction de la requête en fonction des paramètres d'URL
  const query: Prisma.ExamWhereInput = {};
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

  // Conditions spécifiques selon le rôle de l'utilisateur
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
  let orderBy: Prisma.ExamOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "date":
        orderBy = { startTime: order as "asc" | "desc" };
        break;
      case "subject":
        orderBy = { lesson: { subject: { name: order as "asc" | "desc" } } };
        break;
      default:
        orderBy = { startTime: "desc" };
    }
  } else {
    orderBy = { startTime: "desc" };
  }

  // Get classes and subjects for filters
  const [classes, subjects] = await Promise.all([
    prisma.class.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.subject.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  // Requête à la base de données pour récupérer les examens correspondants et le nombre total
  const [donnees, count] = await prisma.$transaction([
    prisma.exam.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            subject: { select: { name: true, id: true } },
            teacher: { select: { name: true, surname: true } },
            class: { select: { name: true, id: true } },
          },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.exam.count({ where: query }),
  ]);

  // Filter and sort options
  const filterOptions = [
    {
      label: "Classe",
      field: "classId",
      type: "select" as const,
      options: classes.map(c => ({ label: c.name, value: c.id.toString() })),
    },
  ];

  const sortOptions = [
    { label: "Date (récent)", value: "date-desc", field: "date", order: "desc" as const },
    { label: "Date (ancien)", value: "date-asc", field: "date", order: "asc" as const },
    { label: "Matière (A-Z)", value: "subject-asc", field: "subject", order: "asc" as const },
    { label: "Matière (Z-A)", value: "subject-desc", field: "subject", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      {/* HAUT */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Tous les examens</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{count} examen{count > 1 ? 's' : ''} trouvé{count > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <FilterModal filters={filterOptions} />
            <SortDropdown options={sortOptions} />
            {(role === "admin" || role === "teacher") && (
              <FormContainer table="exam" type="create" />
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

export default PageListeExamens;
