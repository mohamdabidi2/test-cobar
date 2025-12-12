import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import MobileDataCards from "@/components/MobileDataCards";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { Class, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { auth } from "@clerk/nextjs/server";

// Définition du type pour la liste des enseignants avec matières et classes associées
type ListeEnseignant = Teacher & { subjects: Subject[] } & { classes: Class[] };

// Page de la liste des enseignants (en français)
const PageListeEnseignants = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  // Récupération du rôle de l'utilisateur connecté
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  // Définition des colonnes du tableau d'enseignants
  const colonnes = [
    {
      enTete: "Infos",
      cle: "info",
    },
    ...(role !== "parent" && role !== "student"
      ? [
        {
          enTete: "Identifiant",
          cle: "teacherId",
          classeNom: "hidden md:table-cell",
        },
      ]
      : []),
    {
      enTete: "Matières",
      cle: "subjects",
      classeNom: "hidden md:table-cell",
    },
    ...(role !== "parent" && role !== "student"
      ? [
        {
          enTete: "Classes",
          cle: "classes",
          classeNom: "hidden md:table-cell",
        },
        {
          enTete: "Téléphone",
          cle: "phone",
          classeNom: "hidden lg:table-cell",
        },
        {
          enTete: "Adresse",
          cle: "address",
          classeNom: "hidden lg:table-cell",
        },
      ]
      : []),
    ...((role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance")
      ? [
        {
          enTete: "Actions",
          cle: "action",
        },
      ]
      : []),
  ];

  // Fonction d'affichage d'une ligne du tableau d'enseignants
  const afficherLigne = (item: ListeEnseignant) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">
        <Image
          src={item.img || "/noAvatar.png"}
          alt=""
          width={40}
          height={40}
          className="md:hidden xl:block w-10 h-10 rounded-full object-cover"
        />
        <div className="flex flex-col">
          <h3 className="font-semibold">{item.name}</h3>
          <p className="text-xs text-gray-500">{item?.email}</p>
        </div>
      </td>
      {role !== "parent" && role !== "student" && (
        <td className="hidden md:table-cell">{item.username}</td>
      )}
      <td className="hidden md:table-cell">
        {item.subjects.map((subject) => subject.name).join(", ")}
      </td>
      {role !== "parent" && role !== "student" && (
        <>
          <td className="hidden md:table-cell">
            {item.classes.map((classeItem) => classeItem.name).join(", ")}
          </td>
          <td className="hidden lg:table-cell">{item.phone}</td>
          <td className="hidden lg:table-cell">{item.address}</td>
        </>
      )}
      <td>
        <div className="flex items-center gap-2">
          {role !== "parent" && role !== "student" && (
            <Link href={`/list/teachers/${item.id}`}>
              <button className="w-7 h-7 flex items-center justify-center rounded-full bg-lamaSky">
                <Image src="/view.png" alt="" width={16} height={16} />
              </button>
            </Link>
          )}
          {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
            <FormContainer table="teacher" type="delete" id={item.id} />
          )}
        </div>
      </td>
    </tr>
  );

  const { page, sort, order, ...autresParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Construction des filtres depuis les paramètres d'URL
  const query: Prisma.TeacherWhereInput = {};

  if (autresParams) {
    for (const [key, value] of Object.entries(autresParams)) {
      if (value !== undefined) {
        switch (key) {
          case "classId":
            query.lessons = {
              some: {
                classId: parseInt(value),
              },
            };
            break;
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          case "sex":
            query.sex = value as "MALE" | "FEMALE";
            break;
          case "subjectId":
            query.subjects = {
              some: {
                id: parseInt(value),
              },
            };
            break;
          default:
            break;
        }
      }
    }
  }

  // Role-scoped visibility
  if (role === "teacher" && userId) {
    query.id = userId;
  } else if (role === "student" && userId) {
    // Teachers who teach student's class
    const student = await prisma.student.findUnique({ where: { id: userId }, select: { classId: true } });
    if (student?.classId) {
      query.lessons = { some: { classId: student.classId } };
    } else {
      query.id = "__none__" as any; // no results
    }
  } else if (role === "parent" && userId) {
    // Teachers who teach any of the parent's children classes
    const children = await prisma.student.findMany({ where: { parentId: userId }, select: { classId: true } });
    const classIds = Array.from(new Set(children.map(c => c.classId).filter(Boolean))) as number[];
    if (classIds.length) {
      query.lessons = { some: { classId: { in: classIds } as any } } as any;
    } else {
      query.id = "__none__" as any;
    }
  }

  // Sorting logic
  let orderBy: Prisma.TeacherOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "name":
        orderBy = { name: order as "asc" | "desc" };
        break;
      case "createdAt":
        orderBy = { createdAt: order as "asc" | "desc" };
        break;
      default:
        orderBy = { createdAt: "desc" };
    }
  } else {
    orderBy = { createdAt: "desc" };
  }

  // Get subjects for filter
  const subjects = await prisma.subject.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const [donnees, count] = await prisma.$transaction([
    prisma.teacher.findMany({
      where: query,
      include: {
        subjects: true,
        classes: true,
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.teacher.count({ where: query }),
  ]);

  // Prepare data for mobile cards
  const mobileCardData = donnees.map((teacher) => ({
    id: teacher.id,
    title: `${teacher.name} ${teacher.surname}`,
    subtitle: `@${teacher.username}`,
    image: teacher.img || undefined,
    badge: {
      text: teacher.sex === 'MALE' ? 'Homme' : 'Femme',
      color: teacher.sex === 'MALE' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
    },
    details: [
      {
        icon: '/subject.png',
        label: 'Matières',
        value: teacher.subjects.map(s => s.name).join(', ') || 'Aucune'
      },
      {
        icon: '/class.png',
        label: 'Classes',
        value: teacher.classes.map(c => c.name).join(', ') || 'Aucune'
      },
      ...(teacher.email ? [{
        icon: '/mail.png',
        label: 'Email',
        value: teacher.email
      }] : []),
      ...(teacher.phone ? [{
        icon: '/phone.png',
        label: 'Téléphone',
        value: teacher.phone
      }] : [])
    ],
    actions: [
      {
        label: 'Voir',
        href: `/list/teachers/${teacher.id}`,
        variant: 'primary' as const
      },
      ...((role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") ? [
        {
          label: 'Modifier',
          href: '#',
          variant: 'secondary' as const
        },
        {
          label: 'Supprimer',
          href: '#',
          variant: 'danger' as const
        }
      ] : [])
    ]
  }));

  // Filter options
  const filterOptions = [
    {
      label: "Genre",
      field: "sex",
      type: "select" as const,
      options: [
        { label: "Homme", value: "MALE" },
        { label: "Femme", value: "FEMALE" },
      ],
    },
    {
      label: "Matière",
      field: "subjectId",
      type: "select" as const,
      options: subjects.map((s) => ({ label: s.name, value: s.id.toString() })),
    },
  ];

  // Sort options
  const sortOptions = [
    { label: "Nom (A-Z)", value: "name-asc", field: "name", order: "asc" as const },
    { label: "Nom (Z-A)", value: "name-desc", field: "name", order: "desc" as const },
    { label: "Plus récent", value: "date-desc", field: "createdAt", order: "desc" as const },
    { label: "Plus ancien", value: "date-asc", field: "createdAt", order: "asc" as const },
  ];

  return (
    <>
      {/* Desktop/Tablet View */}
      <div className="hidden md:block bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              Tous les enseignants
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              {count} enseignant{count > 1 ? 's' : ''} trouvé{count > 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-2 self-end">
              <FilterModal filters={filterOptions} />
              <SortDropdown options={sortOptions} />
              {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
                <FormContainer table="teacher" type="create" />
              )}
            </div>
          </div>
        </div>
        {/* TABLEAU - LISTE */}
        <Table colonnes={colonnes} afficherLigne={afficherLigne} donnees={donnees} />
        {/* PAGINATION */}
        <Pagination page={p} count={count} />
      </div>

      {/* Mobile View */}
      <div className="block md:hidden">
        <MobileDataCards
          title="Tous les enseignants"
          subtitle={`${count} enseignant${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''}`}
          items={mobileCardData}
          totalCount={count}
          showPagination={count > ITEM_PER_PAGE}
          currentPage={p}
          totalPages={Math.ceil(count / ITEM_PER_PAGE)}
        />
      </div>
    </>
  );
};

export default PageListeEnseignants;
