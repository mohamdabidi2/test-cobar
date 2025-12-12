import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Lesson, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

// Définir le type pour une ligne de la liste des leçons
type LessonList = Lesson & { subject: Subject } & { class: Class } & {
  teacher: Teacher;
};

const LessonListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {

  // Authentification et récupération du rôle de l'utilisateur
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  // Définition des colonnes du tableau, avec l'affichage conditionnel selon le rôle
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
    ...((role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance")
      ? [
        {
          enTete: "Actions",
          cle: "action",
        },
      ]
      : []),
  ];

  // Fonction pour rendre une ligne du tableau
  const afficherLigne = (item: LessonList) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.subject.name}</td>
      <td>{item.class.name}</td>
      <td className="hidden md:table-cell">
        {item.teacher.name + " " + item.teacher.surname}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
            <>
              <FormContainer table="lesson" type="update" data={item} />
              <FormContainer table="lesson" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  // Extraction de la page courante et des autres paramètres de recherche
  const { page, sort, order, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // Construction de la requête en fonction des paramètres d'URL
  const requete: Prisma.LessonWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "classId":
            requete.classId = parseInt(value);
            break;
          case "teacherId":
            requete.teacherId = value;
            break;
          case "search":
            requete.OR = [
              { subject: { name: { contains: value, mode: "insensitive" } } },
              { teacher: { name: { contains: value, mode: "insensitive" } } },
            ];
            break;
          default:
            break;
        }
      }
    }
  }

  // Filtrage par rôle: chaque rôle ne voit que ses leçons pertinentes
  if (role === "teacher" && userId) {
    requete.teacherId = userId;
  } else if (role === "student" && userId) {
    const student = await prisma.student.findUnique({ where: { id: userId }, select: { classId: true } });
    if (student?.classId) requete.classId = student.classId;
  } else if (role === "parent" && userId) {
    const children = await prisma.student.findMany({ where: { parentId: userId }, select: { classId: true } });
    const classIds = Array.from(new Set(children.map(c => c.classId).filter(Boolean))) as number[];
    if (classIds.length) requete.classId = { in: classIds } as any;
    else requete.classId = -1 as any; // no results if no classes
  }

  // Sorting logic
  let orderBy: Prisma.LessonOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "subject":
        orderBy = { subject: { name: order as "asc" | "desc" } };
        break;
      case "teacher":
        orderBy = { teacher: { name: order as "asc" | "desc" } };
        break;
      default:
        orderBy = { subject: { name: "asc" } };
    }
  } else {
    orderBy = { subject: { name: "asc" } };
  }

  // Get classes and subjects for filters
  const [classes, subjects] = await Promise.all([
    prisma.class.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.subject.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  // Récupération des données et du nombre total de résultats
  const [donnees, total] = await prisma.$transaction([
    prisma.lesson.findMany({
      where: requete,
      include: {
        subject: { select: { name: true, id: true } },
        class: { select: { name: true, id: true } },
        teacher: { select: { name: true, surname: true, id: true } },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.lesson.count({ where: requete }),
  ]);

  // Filter and sort options
  const filterOptions = [
    {
      label: "Classe",
      field: "classId",
      type: "select" as const,
      options: classes.map(c => ({ label: c.name, value: c.id.toString() })),
    },
    {
      label: "Matière",
      field: "subjectId",
      type: "select" as const,
      options: subjects.map(s => ({ label: s.name, value: s.id.toString() })),
    },
  ];

  const sortOptions = [
    { label: "Matière (A-Z)", value: "subject-asc", field: "subject", order: "asc" as const },
    { label: "Matière (Z-A)", value: "subject-desc", field: "subject", order: "desc" as const },
    { label: "Enseignant (A-Z)", value: "teacher-asc", field: "teacher", order: "asc" as const },
    { label: "Enseignant (Z-A)", value: "teacher-desc", field: "teacher", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      {/* EN-TÊTE */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Toutes les leçons</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{total} leçon{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <FilterModal filters={filterOptions} />
            <SortDropdown options={sortOptions} />
            {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && <FormContainer table="lesson" type="create" />}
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

export default LessonListPage;
