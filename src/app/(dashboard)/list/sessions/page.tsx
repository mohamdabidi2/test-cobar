import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import FilterModal from "@/components/FilterModal";
import SortDropdown from "@/components/SortDropdown";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Session, Prisma } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

type SessionWithCounts = Session & {
    _count: {
        students: number;
        classes: number;
        packs: number;
        payments: number;
    };
};

const SessionsListPage = async ({
    searchParams,
}: {
    searchParams: { [key: string]: string | undefined };
}) => {
    const { userId, sessionClaims } = auth();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    // Only admin, director, and administrateur can access
    if (role !== "admin" && role !== "directeur" && role !== "administrateur") {
        return (
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
                <p className="text-red-500">Accès non autorisé</p>
            </div>
        );
    }

    const columns = [
        {
            enTete: "Nom de la session",
            cle: "name",
        },
        {
            enTete: "Date de début",
            cle: "startDate",
            classeNom: "hidden md:table-cell",
        },
        {
            enTete: "Date de fin",
            cle: "endDate",
            classeNom: "hidden md:table-cell",
        },
        {
            enTete: "Statut",
            cle: "status",
        },
        {
            enTete: "Élèves",
            cle: "students",
            classeNom: "hidden lg:table-cell",
        },
        {
            enTete: "Classes",
            cle: "classes",
            classeNom: "hidden lg:table-cell",
        },
        {
            enTete: "Actions",
            cle: "action",
        },
    ];

    const renderRow = (item: SessionWithCounts) => (
        <tr
            key={item.id}
            className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
        >
            <td className="flex items-center gap-4 p-4 font-medium">{item.name}</td>
            <td className="hidden md:table-cell">
                {new Date(item.startDate).toLocaleDateString("fr-FR")}
            </td>
            <td className="hidden md:table-cell">
                {new Date(item.endDate).toLocaleDateString("fr-FR")}
            </td>
            <td>
                <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${item.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                        }`}
                >
                    {item.status === "ACTIVE" ? "Active" : "Inactive"}
                </span>
            </td>
            <td className="hidden lg:table-cell">{item._count.students}</td>
            <td className="hidden lg:table-cell">{item._count.classes}</td>
            <td>
                <div className="flex items-center gap-2">
                    <FormContainer table="session" type="update" data={item} />
                    <FormContainer table="session" type="delete" id={item.id} />
                </div>
            </td>
        </tr>
    );

    const { page, sort, order, ...queryParams } = searchParams;
    const p = page ? parseInt(page) : 1;

    const query: Prisma.SessionWhereInput = {};

    if (queryParams) {
        for (const [key, value] of Object.entries(queryParams)) {
            if (value !== undefined) {
                switch (key) {
                    case "search":
                        query.name = { contains: value, mode: "insensitive" };
                        break;
                    case "status":
                        query.status = value as any;
                        break;
                    default:
                        break;
                }
            }
        }
    }

    let orderBy: Prisma.SessionOrderByWithRelationInput = {};
    if (sort && order) {
        switch (sort) {
            case "name":
                orderBy = { name: order as "asc" | "desc" };
                break;
            case "startDate":
                orderBy = { startDate: order as "asc" | "desc" };
                break;
            default:
                orderBy = { startDate: "desc" };
        }
    } else {
        orderBy = { startDate: "desc" };
    }

    const [data, total] = await prisma.$transaction([
        prisma.session.findMany({
            where: query,
            include: {
                _count: {
                    select: {
                        students: true,
                        classes: true,
                        packs: true,
                        payments: true,
                    },
                },
            },
            orderBy,
            take: ITEM_PER_PAGE,
            skip: ITEM_PER_PAGE * (p - 1),
        }),
        prisma.session.count({ where: query }),
    ]);

    const filterOptions = [
        {
            label: "Statut",
            field: "status",
            type: "select" as const,
            options: [
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
            ],
        },
    ];

    const sortOptions = [
        { label: "Nom (A-Z)", value: "name-asc", field: "name", order: "asc" as const },
        { label: "Nom (Z-A)", value: "name-desc", field: "name", order: "desc" as const },
        { label: "Plus récente", value: "date-desc", field: "startDate", order: "desc" as const },
        { label: "Plus ancienne", value: "date-asc", field: "startDate", order: "asc" as const },
    ];

    return (
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft m-4 mt-0 border border-slate-200/50">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                        Gestion des sessions
                    </h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        {total} session{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}
                    </p>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
                    <TableSearch />
                    <div className="flex items-center gap-2 self-end">
                        <FilterModal filters={filterOptions} />
                        <SortDropdown options={sortOptions} />
                        <FormContainer table="session" type="create" />
                    </div>
                </div>
            </div>
            <Table colonnes={columns} afficherLigne={renderRow} donnees={data} />
            <Pagination page={p} count={total} />
        </div>
    );
};

export default SessionsListPage;
