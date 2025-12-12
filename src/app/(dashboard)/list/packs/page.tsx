import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Pack, Prisma, Session } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

type PackWithRelations = Pack & {
    session: Session;
    _count: {
        classes: number;
        payments: number;
    };
};

const PacksListPage = async ({
    searchParams,
}: {
    searchParams: { [key: string]: string | undefined };
}) => {
    const { userId, sessionClaims } = auth();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    // Admin, director, administrateur, and finance can access
    if (
        role !== "admin" &&
        role !== "directeur" &&
        role !== "administrateur" &&
        role !== "finance"
    ) {
        return (
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
                <p className="text-red-500">Accès non autorisé</p>
            </div>
        );
    }

    const columns = [
        {
            enTete: "Nom du pack",
            cle: "packName",
        },
        {
            enTete: "Montant",
            cle: "amount",
        },
        {
            enTete: "Session",
            cle: "session",
            classeNom: "hidden md:table-cell",
        },
        {
            enTete: "Classes",
            cle: "classes",
            classeNom: "hidden lg:table-cell",
        },
        {
            enTete: "Paiements",
            cle: "payments",
            classeNom: "hidden lg:table-cell",
        },
        {
            enTete: "Actions",
            cle: "action",
        },
    ];

    const renderRow = (item: PackWithRelations) => (
        <tr
            key={item.id}
            className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
        >
            <td className="flex items-center gap-4 p-4 font-medium">
                <div>
                    <div>{item.packName}</div>
                    {item.description && (
                        <div className="text-xs text-gray-500">{item.description}</div>
                    )}
                </div>
            </td>
            <td className="font-semibold text-green-600">{item.amount.toFixed(2)} TND</td>
            <td className="hidden md:table-cell">
                <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${item.session.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                        }`}
                >
                    {item.session.name}
                </span>
            </td>
            <td className="hidden lg:table-cell">
                {item._count.classes > 0 ? `${item._count.classes} classe(s)` : "Toutes"}
            </td>
            <td className="hidden lg:table-cell">{item._count.payments}</td>
            <td>
                <div className="flex items-center gap-2">
                    <FormContainer table="pack" type="update" data={item} />
                    <FormContainer table="pack" type="delete" id={item.id} />
                </div>
            </td>
        </tr>
    );

    const { page, sort, order, ...queryParams } = searchParams;
    const p = page ? parseInt(page) : 1;

    const query: Prisma.PackWhereInput = {};

    if (queryParams) {
        for (const [key, value] of Object.entries(queryParams)) {
            if (value !== undefined) {
                switch (key) {
                    case "search":
                        query.packName = { contains: value, mode: "insensitive" };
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

    let orderBy: Prisma.PackOrderByWithRelationInput = {};
    if (sort && order) {
        switch (sort) {
            case "packName":
                orderBy = { packName: order as "asc" | "desc" };
                break;
            case "amount":
                orderBy = { amount: order as "asc" | "desc" };
                break;
            default:
                orderBy = { createdAt: "desc" };
        }
    } else {
        orderBy = { createdAt: "desc" };
    }

    const [data, total, sessions] = await prisma.$transaction([
        prisma.pack.findMany({
            where: query,
            include: {
                session: true,
                _count: {
                    select: {
                        classes: true,
                        payments: true,
                    },
                },
            },
            orderBy,
            take: ITEM_PER_PAGE,
            skip: ITEM_PER_PAGE * (p - 1),
        }),
        prisma.pack.count({ where: query }),
        prisma.session.findMany({
            select: { id: true, name: true, status: true },
            orderBy: { startDate: "desc" },
        }),
    ]);

    const filterOptions = [
        {
            label: "Session",
            field: "sessionId",
            type: "select" as const,
            options: sessions.map((s) => ({
                label: `${s.name}${s.status === "ACTIVE" ? " (Active)" : ""}`,
                value: s.id.toString(),
            })),
        },
    ];

    const sortOptions = [
        { label: "Nom (A-Z)", value: "name-asc", field: "packName", order: "asc" as const },
        { label: "Nom (Z-A)", value: "name-desc", field: "packName", order: "desc" as const },
        { label: "Prix (croissant)", value: "amount-asc", field: "amount", order: "asc" as const },
        { label: "Prix (décroissant)", value: "amount-desc", field: "amount", order: "desc" as const },
    ];

    return (
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                        Gestion des packs
                    </h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        {total} pack{total > 1 ? 's' : ''} trouvé{total > 1 ? 's' : ''}
                    </p>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
                    <TableSearch />
                    <div className="flex items-center gap-2 self-end">
                        <FilterModal filters={filterOptions} />
                        <SortDropdown options={sortOptions} />
                        <FormContainer table="pack" type="create" />
                    </div>
                </div>
            </div>
            <Table colonnes={columns} afficherLigne={renderRow} donnees={data} />
            <Pagination page={p} count={total} />
        </div>
    );
};

export default PacksListPage;
