import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import BulkAttendance from "@/components/attendance/BulkAttendance";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Prisma } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

const AttendanceListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const { page, sort, order, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.AttendanceWhereInput = {};
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "studentId":
            query.studentId = value;
            break;
          case "lessonId":
            query.lessonId = parseInt(value);
            break;
          case "present":
            query.present = value === "true";
            break;
          default:
            break;
        }
      }
    }
  }

  // Role-scoped filtering
  if (role === "teacher" && userId) {
    query.lesson = { teacherId: userId } as any;
  } else if (role === "student" && userId) {
    query.studentId = userId;
  } else if (role === "parent" && userId) {
    query.student = { parentId: userId } as any;
  }

  // Sorting logic
  let orderBy: any = { date: "desc" };
  if (sort && order) {
    switch (sort) {
      case "date":
        orderBy = { date: order as "asc" | "desc" };
        break;
      case "student":
        orderBy = { student: { name: order as "asc" | "desc" } };
        break;
      default:
        orderBy = { date: "desc" };
    }
  }

  const [rows, count] = await prisma.$transaction([
    prisma.attendance.findMany({
      where: query,
      include: {
        student: { select: { name: true, surname: true } },
        lesson: { select: { name: true } },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
      orderBy,
    }),
    prisma.attendance.count({ where: query }),
  ]);

  const columns = [
    { enTete: "Élève", cle: "student" },
    { enTete: "Leçon", cle: "lesson" },
    { enTete: "Date", cle: "date", classeNom: "hidden md:table-cell" },
    { enTete: "Statut", cle: "status", classeNom: "hidden md:table-cell" },
    { enTete: "Actions", cle: "action" },
  ];

  const renderRow = (item: any) => (
    <tr key={item.id} className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight">
      <td className="p-4">{item.student.name} {item.student.surname}</td>
      <td>{item.lesson.name}</td>
      <td className="hidden md:table-cell">{new Intl.DateTimeFormat("fr-FR", { dateStyle: 'short', timeStyle: 'short' }).format(item.date)}</td>
      <td className="hidden md:table-cell">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {item.present ? 'Présent' : 'Absent'}
        </span>
      </td>
      <td>
        <div className="flex items-center gap-2">
          <FormContainer table="attendance" type="update" data={item} />
          <FormContainer table="attendance" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  const filterOptions = [
    {
      label: "Statut",
      field: "present",
      type: "select" as const,
      options: [
        { label: "Présent", value: "true" },
        { label: "Absent", value: "false" },
      ],
    },
  ];

  const sortOptions = [
    { label: "Date (récent)", value: "date-desc", field: "date", order: "desc" as const },
    { label: "Date (ancien)", value: "date-asc", field: "date", order: "asc" as const },
    { label: "Élève (A-Z)", value: "student-asc", field: "student", order: "asc" as const },
    { label: "Élève (Z-A)", value: "student-desc", field: "student", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Présences</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{count} enregistrement{count > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <FilterModal filters={filterOptions} />
            <SortDropdown options={sortOptions} />
            <FormContainer table="attendance" type="create" />
          </div>
        </div>
      </div>
      <Table colonnes={columns} afficherLigne={renderRow} donnees={rows} />
      <Pagination page={p} count={count} />
    </div>
  );
};

export default AttendanceListPage;


