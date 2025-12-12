import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import SortDropdown from "@/components/SortDropdown";
import AbsenceApprovalButtons from "@/components/AbsenceApprovalButtons";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { auth } from "@clerk/nextjs/server";

type AbsenceRow = {
  id: number;
  date: Date;
  reason: string | null;
  status: string;
  teacher: { id: string; name: string; surname: string }
};

const PageAbsences = async ({ searchParams }: { searchParams: { [key: string]: string | undefined } }) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const { page, search, sort, order } = searchParams;
  const p = page ? parseInt(page) : 1;

  const where: any = {};
  if (search) {
    where.OR = [
      { reason: { contains: search, mode: 'insensitive' } },
      { teacher: { name: { contains: search, mode: 'insensitive' } } },
      { teacher: { surname: { contains: search, mode: 'insensitive' } } },
    ];
  }

  // Role-scoped filtering: teachers see their own absences; others default to all (admin) or none
  if (role === 'teacher' && userId) {
    where.teacherId = userId;
  }

  // Sorting logic
  let orderBy: any = { date: 'desc' };
  if (sort && order) {
    switch (sort) {
      case "date":
        orderBy = { date: order as "asc" | "desc" };
        break;
      case "teacher":
        orderBy = { teacher: { name: order as "asc" | "desc" } };
        break;
      case "status":
        orderBy = { status: order as "asc" | "desc" };
        break;
      default:
        orderBy = { date: "desc" };
    }
  }

  const [rows, count] = await prisma.$transaction([
    prisma.teacherAbsence.findMany({
      where,
      include: { teacher: { select: { id: true, name: true, surname: true } } },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.teacherAbsence.count({ where }),
  ]);

  const columns = [
    { enTete: 'Enseignant', cle: 'teacher' },
    { enTete: 'Date', cle: 'date' },
    { enTete: 'Raison', cle: 'reason', classeNom: 'hidden md:table-cell' },
    { enTete: 'Statut', cle: 'status' },
    ...(role === 'admin' || role === 'directeur' || role === 'administrateur'
      ? [{ enTete: 'Actions', cle: 'action' }]
      : []),
  ];

  const renderRow = (item: AbsenceRow) => (
    <tr key={item.id} className="border-b border-slate-200/50 text-sm hover:bg-blue-50/30 transition-colors">
      <td className="p-4 font-semibold text-slate-900">{item.teacher.name} {item.teacher.surname}</td>
      <td className="p-4 text-slate-700">{new Intl.DateTimeFormat('fr-FR').format(new Date(item.date))}</td>
      <td className="hidden md:table-cell p-4 max-w-[320px] truncate text-slate-600">{item.reason || '-'}</td>
      <td className="p-4">
        <AbsenceApprovalButtons absence={item} role={role} />
      </td>
      {(role === 'admin' || role === 'directeur' || role === 'administrateur') && (
        <td className="p-4">
          <div className="flex items-center gap-2">
            <FormContainer table="teacherAbsence" type="update" data={item} />
            <FormContainer table="teacherAbsence" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  const sortOptions = [
    { label: "Date (récent)", value: "date-desc", field: "date", order: "desc" as const },
    { label: "Date (ancien)", value: "date-asc", field: "date", order: "asc" as const },
    { label: "Enseignant (A-Z)", value: "teacher-asc", field: "teacher", order: "asc" as const },
    { label: "Enseignant (Z-A)", value: "teacher-desc", field: "teacher", order: "desc" as const },
    { label: "Statut (A-Z)", value: "status-asc", field: "status", order: "asc" as const },
    { label: "Statut (Z-A)", value: "status-desc", field: "status", order: "desc" as const },
  ];

  // Statistics
  const pending = rows.filter(r => r.status === 'PENDING').length;
  const approved = rows.filter(r => r.status === 'APPROVED').length;
  const rejected = rows.filter(r => r.status === 'REJECTED').length;

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            📅 Absences enseignants
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{count} absence{count > 1 ? 's' : ''} enregistrée{count > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <SortDropdown options={sortOptions} />
            <FormContainer table="teacherAbsence" type="create" />
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border-2 border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-amber-700 font-semibold">
              En attente
            </p>
            <span className="text-2xl">⏳</span>
          </div>
          <p className="text-3xl font-bold text-amber-900">{pending}</p>
          <p className="text-xs text-amber-600 mt-1">
            {count > 0 ? ((pending / count) * 100).toFixed(0) : 0}% du total
          </p>
        </div>

        <div className="rounded-2xl border-2 border-emerald-200/50 bg-gradient-to-br from-emerald-50 to-green-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-emerald-700 font-semibold">
              Approuvées
            </p>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-3xl font-bold text-emerald-900">{approved}</p>
          <p className="text-xs text-emerald-600 mt-1">
            {count > 0 ? ((approved / count) * 100).toFixed(0) : 0}% approuvé
          </p>
        </div>

        <div className="rounded-2xl border-2 border-rose-200/50 bg-gradient-to-br from-rose-50 to-red-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-rose-700 font-semibold">
              Rejetées
            </p>
            <span className="text-2xl">❌</span>
          </div>
          <p className="text-3xl font-bold text-rose-900">{rejected}</p>
          <p className="text-xs text-rose-600 mt-1">
            {count > 0 ? ((rejected / count) * 100).toFixed(0) : 0}% rejeté
          </p>
        </div>
      </div>

      <Table colonnes={columns} afficherLigne={renderRow} donnees={rows as any} />
      <Pagination page={p} count={count} />
    </div>
  );
};

export default PageAbsences;
