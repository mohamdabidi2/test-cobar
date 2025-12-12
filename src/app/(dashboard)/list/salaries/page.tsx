import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

type SalaryRow = { id: number; amount: number; date: Date; note: string | null; teacher: { id: string; name: string; surname: string } };

const PageSalaries = async ({ searchParams }: { searchParams: { [key: string]: string | undefined } }) => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const { page, search, sort, order } = searchParams;
  const p = page ? parseInt(page) : 1;

  const where: any = {};
  if (search) {
    where.OR = [
      { note: { contains: search, mode: 'insensitive' } },
      { teacher: { name: { contains: search, mode: 'insensitive' } } },
      { teacher: { surname: { contains: search, mode: 'insensitive' } } },
    ];
  }

  // Role-scoped filtering: teacher sees only own salary; others unrestricted (admin/finance)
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
      case "amount":
        orderBy = { amount: order as "asc" | "desc" };
        break;
      case "teacher":
        orderBy = { teacher: { name: order as "asc" | "desc" } };
        break;
      default:
        orderBy = { date: "desc" };
    }
  }

  const [rows, count] = await prisma.$transaction([
    prisma.salaryPayment.findMany({
      where,
      include: { teacher: { select: { id: true, name: true, surname: true } } },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.salaryPayment.count({ where }),
  ]);

  const columns = [
    { enTete: 'Enseignant', cle: 'teacher' },
    { enTete: 'Date', cle: 'date' },
    { enTete: 'Montant', cle: 'amount' },
    { enTete: 'Note', cle: 'note', classeNom: 'hidden md:table-cell' },
    { enTete: 'Actions', cle: 'action' },
  ];

  const renderRow = (item: SalaryRow) => (
    <tr key={item.id} className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight">
      <td className="p-4">{item.teacher.name} {item.teacher.surname}</td>
      <td>{new Intl.DateTimeFormat('fr-FR').format(new Date(item.date))}</td>
      <td>{item.amount.toFixed(2)} DH</td>
      <td className="hidden md:table-cell max-w-[320px] truncate">{item.note || '-'}</td>
      <td>
        <div className="flex items-center gap-2">
          <FormContainer table="salaryPayment" type="update" data={item} />
          <FormContainer table="salaryPayment" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  const sortOptions = [
    { label: "Date (récent)", value: "date-desc", field: "date", order: "desc" as const },
    { label: "Date (ancien)", value: "date-asc", field: "date", order: "asc" as const },
    { label: "Montant (croissant)", value: "amount-asc", field: "amount", order: "asc" as const },
    { label: "Montant (décroissant)", value: "amount-desc", field: "amount", order: "desc" as const },
    { label: "Enseignant (A-Z)", value: "teacher-asc", field: "teacher", order: "asc" as const },
    { label: "Enseignant (Z-A)", value: "teacher-desc", field: "teacher", order: "desc" as const },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Salaires de l&apos;équipe</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{count} paiement{count > 1 ? 's' : ''} enregistré{count > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-2 self-end">
            <SortDropdown options={sortOptions} />
            <FormContainer table="salaryPayment" type="create" />
          </div>
        </div>
      </div>
      <Table colonnes={columns} afficherLigne={renderRow} donnees={rows as any} />
      <Pagination page={p} count={count} />
    </div>
  );
};

export default PageSalaries;


