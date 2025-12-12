import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import MobileDataCards from "@/components/MobileDataCards";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";

import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Prisma, Student } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";

import { auth } from "@clerk/nextjs/server";

// Définition du type pour la liste des étudiants incluant la classe
type ListeEtudiant = Student & { class: Class };

// Page de la liste des étudiants (en français)
const PageListeEtudiants = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  // Récupération du rôle de l'utilisateur connecté
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  // Définition des colonnes du tableau d'élèves
  const colonnes = [
    {
      enTete: "Infos",
      cle: "info",
    },
    {
      enTete: "Identifiant",
      cle: "studentId",
      classeNom: "hidden md:table-cell",
    },
    {
      enTete: "Niveau",
      cle: "grade",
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
    ...((role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance")
      ? [
        {
          enTete: "Actions",
          cle: "action",
        },
      ]
      : []),
  ];

  // Fonction pour afficher une ligne du tableau d'élèves
  const afficherLigne = (eleve: ListeEtudiant) => (
    <tr
      key={eleve.id}
      className="group transition-all duration-200"
    >
      <td className="flex items-center gap-4 p-4">
        <div className="relative">
          <Image
            src={eleve.img || "/noAvatar.png"}
            alt=""
            width={44}
            height={44}
            className="md:hidden xl:block w-11 h-11 rounded-full object-cover ring-2 ring-primary-100 group-hover:ring-primary-300 transition-all duration-200"
          />
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
        </div>
        <div className="flex flex-col">
          <h3 className="font-bold text-slate-800 group-hover:text-primary-600 transition-colors">{eleve.name}</h3>
          <p className="text-xs text-slate-500 font-medium">{eleve.class.name}</p>
        </div>
      </td>
      <td className="hidden md:table-cell">
        <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-sm font-semibold">
          {eleve.username}
        </span>
      </td>
      <td className="hidden md:table-cell">
        <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-primary-500 to-purple-600 text-white text-sm font-bold shadow-sm">
          {eleve.class.name[0]}
        </span>
      </td>
      <td className="hidden lg:table-cell">
        <span className="text-sm text-slate-700">
          {eleve.phone || "-"}
        </span>
      </td>
      <td className="hidden lg:table-cell">
        <span className="text-sm text-slate-700">
          {eleve.address || "-"}
        </span>
      </td>
      {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
        <td>
          <div className="flex items-center gap-2">
            <Link href={`/list/students/${eleve.id}`}>
              <button className="w-7 h-7 flex items-center justify-center rounded-full bg-sky-100 hover:bg-sky-200 transition-colors">
                <Image src="/view.png" alt="" width={16} height={16} />
              </button>
            </Link>
            <FormContainer table="student" type="update" data={eleve} />
            <FormContainer table="student" type="delete" id={eleve.id} />
          </div>
        </td>
      )}
    </tr>
  );

  // Gestion de la pagination et des paramètres de recherche
  const { page, sort, order, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Création des filtres selon les paramètres passés
  const requete: Prisma.StudentWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "teacherId":
            requete.class = {
              lessons: {
                some: {
                  teacherId: value,
                },
              },
            };
            break;
          case "search":
            requete.name = { contains: value, mode: "insensitive" };
            break;
          case "sex":
            requete.sex = value as "MALE" | "FEMALE";
            break;
          case "classId":
            requete.classId = parseInt(value);
            break;
          default:
            break;
        }
      }
    }
  }

  // Role-scoped visibility
  if (role === "teacher" && userId) {
    requete.class = {
      teachers: {
        some: { id: userId },
      },
    } as any;
  } else if (role === "student" && userId) {
    requete.id = userId;
  } else if (role === "parent" && userId) {
    requete.parentId = userId;
  }

  // Sorting logic
  let orderBy: Prisma.StudentOrderByWithRelationInput = {};
  if (sort && order) {
    switch (sort) {
      case "name":
        orderBy = { name: order as "asc" | "desc" };
        break;
      case "createdAt":
        orderBy = { createdAt: order as "asc" | "desc" };
        break;
      case "class":
        orderBy = { class: { name: order as "asc" | "desc" } };
        break;
      default:
        orderBy = { createdAt: "desc" };
    }
  } else {
    orderBy = { createdAt: "desc" };
  }

  // Get all classes for filter options
  const classes = await prisma.class.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  // Récupération de la liste des élèves et du nombre total
  const [donnees, total] = await prisma.$transaction([
    prisma.student.findMany({
      where: requete,
      include: {
        class: true,
        parent: {
          select: { name: true, surname: true },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.student.count({ where: requete }),
  ]);

  // Prepare data for mobile cards
  const mobileCardData = donnees.map((student) => ({
    id: student.id,
    title: `${student.name} ${student.surname}`,
    subtitle: `@${student.username}`,
    image: student.img || undefined,
    badge: {
      text: student.sex === 'MALE' ? 'Garçon' : 'Fille',
      color: student.sex === 'MALE' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
    },
    details: [
      {
        icon: '/class.png',
        label: 'Classe',
        value: student.class?.name || 'Non assignée'
      },
      {
        icon: '/parent.png',
        label: 'Parent',
        value: `${student.parent?.name} ${student.parent?.surname}`
      },
      ...(student.email ? [{
        icon: '/mail.png',
        label: 'Email',
        value: student.email
      }] : []),
      ...(student.phone ? [{
        icon: '/phone.png',
        label: 'Téléphone',
        value: student.phone
      }] : [])
    ],
    actions: [
      {
        label: 'Voir',
        href: `/list/students/${student.id}`,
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
        { label: "Garçon", value: "MALE" },
        { label: "Fille", value: "FEMALE" },
      ],
    },
    {
      label: "Classe",
      field: "classId",
      type: "select" as const,
      options: classes.map((c) => ({ label: c.name, value: c.id.toString() })),
    },
  ];

  // Sort options
  const sortOptions = [
    { label: "Nom (A-Z)", value: "name-asc", field: "name", order: "asc" as const },
    { label: "Nom (Z-A)", value: "name-desc", field: "name", order: "desc" as const },
    { label: "Plus récent", value: "date-desc", field: "createdAt", order: "desc" as const },
    { label: "Plus ancien", value: "date-asc", field: "createdAt", order: "asc" as const },
    { label: "Classe (A-Z)", value: "class-asc", field: "class", order: "asc" as const },
    { label: "Classe (Z-A)", value: "class-desc", field: "class", order: "desc" as const },
  ];

  return (
    <>
      {/* Desktop/Tablet View */}
      <div className="hidden md:block bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
        {/* EN-TÊTE */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
              Tous les élèves
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              {total} élève{total > 1 ? 's' : ''} trouvé{total > 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <TableSearch />
            <div className="flex items-center gap-2 self-end">
              <FilterModal filters={filterOptions} />
              <SortDropdown options={sortOptions} />
              {(role === "admin" || role === "administration" || role === "administrateur" || role === "directeur" || role === "finance") && (
                <FormContainer table="student" type="create" />
              )}
            </div>
          </div>
        </div>
        {/* LISTE */}
        <Table colonnes={colonnes} afficherLigne={afficherLigne} donnees={donnees} />
        {/* PAGINATION */}
        <Pagination page={p} count={total} />
      </div>

      {/* Mobile View */}
      <div className="block md:hidden">
        <MobileDataCards
          title="Tous les élèves"
          subtitle={`${total} élève${total > 1 ? 's' : ''} trouvé${total > 1 ? 's' : ''}`}
          items={mobileCardData}
          totalCount={total}
          showPagination={total > ITEM_PER_PAGE}
          currentPage={p}
          totalPages={Math.ceil(total / ITEM_PER_PAGE)}
        />
      </div>
    </>
  );
};

export default PageListeEtudiants;
