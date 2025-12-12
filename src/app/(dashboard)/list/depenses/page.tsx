"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Expense } from "@prisma/client";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import MobileDataCards from "@/components/MobileDataCards";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { createExpense, getAllExpenses } from "@/lib/actions";
import jsPDF from "jspdf";

const statusConfig: Record<
  Expense["status"],
  { label: string; color: string }
> = {
  PENDING: { label: "En attente", color: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Approuvée", color: "bg-emerald-100 text-emerald-700" },
  REJECTED: { label: "Rejetée", color: "bg-rose-100 text-rose-700" },
};

const formatCurrency = (value: number) => `${value.toFixed(2)} TND`;

export default function DepensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    createdBy: "admin",
  });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  const searchTerm =
    searchParams.get("search")?.toLowerCase().trim() ?? "";
  const pageParam = parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const data = await getAllExpenses();
      setExpenses(data);
    } catch (error) {
      console.error("Erreur lors du chargement des dépenses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const filteredExpenses = useMemo(() => {
    if (!searchTerm) return expenses;
    return expenses.filter((expense) => {
      const values = [
        expense.title,
        expense.description,
        expense.createdBy,
        expense.status,
      ]
        .filter(Boolean)
        .map((value) => value!.toLowerCase());
      return values.some((value) => value.includes(searchTerm));
    });
  }, [expenses, searchTerm]);

  const totalCount = filteredExpenses.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEM_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEM_PER_PAGE;
  const paginatedExpenses = filteredExpenses.slice(
    startIndex,
    startIndex + ITEM_PER_PAGE
  );

  const stats = useMemo(() => {
    return {
      totalAmount: expenses.reduce((sum, expense) => sum + expense.amount, 0),
      pending: expenses.filter((e) => e.status === "PENDING").length,
      approved: expenses.filter((e) => e.status === "APPROVED").length,
    };
  }, [expenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const amountNumber = Number(formData.amount);
      const result = await createExpense(
        { success: false, error: false },
        {
          title: formData.title,
          description: formData.description,
          amount: Number.isNaN(amountNumber) ? 0 : amountNumber,
          createdBy: formData.createdBy,
        }
      );

      if (result.success) {
        await fetchExpenses();
        setShowForm(false);
        setFormData({ title: "", description: "", amount: "", createdBy: "admin" });
        alert("Dépense ajoutée avec succès!");
      } else {
        alert("Erreur lors de l'ajout de la dépense");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de l'ajout de la dépense");
    } finally {
      setSubmitting(false);
    }
  };

  const generateExpensePDF = (expense: Expense) => {
    const doc = new jsPDF();

    // Header with gradient background
    doc.setFillColor(79, 70, 229); // Primary color
    doc.rect(0, 0, 210, 40, 'F');

    // School name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("GEOX School", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Reçu de Dépense", 105, 30, { align: "center" });

    // Reset text color
    doc.setTextColor(0, 0, 0);

    // Receipt number and date
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Reçu N°: ${expense.id}`, 20, 50);
    doc.text(`Date: ${new Date(expense.date).toLocaleDateString('fr-FR')}`, 150, 50);

    // Expense information section
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 60, 180, 50, 'F');

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Informations de la Dépense", 20, 70);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Titre: ${expense.title}`, 20, 80);

    if (expense.description) {
      const descLines = doc.splitTextToSize(`Description: ${expense.description}`, 170);
      doc.text(descLines, 20, 87);
    }

    doc.text(`Créé par: ${expense.createdBy || 'Non renseigné'}`, 20, 100);

    // Payment details section
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 120, 180, 40, 'F');

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Détails Financiers", 20, 130);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Montant: ${expense.amount.toFixed(2)} TND`, 20, 140);

    // Status with color
    const statusText = statusConfig[expense.status]?.label || expense.status;
    doc.text(`Statut: ${statusText}`, 20, 150);

    // Status indicator box
    if (expense.status === 'APPROVED') {
      doc.setFillColor(16, 185, 129); // Green
    } else if (expense.status === 'REJECTED') {
      doc.setFillColor(239, 68, 68); // Red
    } else {
      doc.setFillColor(245, 158, 11); // Amber
    }
    doc.rect(70, 145, 30, 6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text(statusText, 85, 149.5, { align: "center" });
    doc.setTextColor(0, 0, 0);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Document officiel - GEOX School", 105, 270, { align: "center" });
    doc.text("GEOX School - Excellence en Éducation", 105, 275, { align: "center" });
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 105, 280, { align: "center" });

    // Border
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(0.5);
    doc.rect(10, 45, 190, 120);

    // Save PDF
    const fileName = `Depense_${expense.title.replace(/[^a-zA-Z0-9]/g, '_')}_${expense.id}_${new Date(expense.date).toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`;
    doc.save(fileName);
  };

  const columns = [
    { enTete: "Dépense", cle: "title" },
    { enTete: "Montant", cle: "amount", classeNom: "hidden md:table-cell" },
    { enTete: "Statut", cle: "status", classeNom: "hidden md:table-cell" },
    { enTete: "Date", cle: "date", classeNom: "hidden lg:table-cell" },
    { enTete: "Créé par", cle: "creator", classeNom: "hidden lg:table-cell" },
    { enTete: "Actions", cle: "actions" },
  ];

  const renderRow = (expense: Expense) => {
    const status = statusConfig[expense.status];
    return (
      <tr
        key={expense.id}
        className="border-b border-slate-200/50 text-sm hover:bg-blue-50/30 transition-colors"
      >
        <td className="p-4">
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-slate-900">{expense.title}</span>
            <span className="text-xs text-slate-500 line-clamp-1">
              {expense.description || "—"}
            </span>
          </div>
        </td>
        <td className="hidden md:table-cell">
          <span className="font-bold text-slate-900">{formatCurrency(expense.amount)}</span>
        </td>
        <td className="hidden md:table-cell">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${expense.status === 'APPROVED'
                ? 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700'
                : expense.status === 'REJECTED'
                  ? 'bg-gradient-to-r from-rose-100 to-red-100 text-rose-700'
                  : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700'
              }`}
          >
            {expense.status === 'APPROVED' && '✅ '}
            {expense.status === 'REJECTED' && '❌ '}
            {expense.status === 'PENDING' && '⏳ '}
            {status?.label ?? expense.status}
          </span>
        </td>
        <td className="hidden lg:table-cell">
          <span className="text-slate-700">
            {new Date(expense.date).toLocaleDateString("fr-FR")}
          </span>
        </td>
        <td className="hidden lg:table-cell">
          <span className="text-slate-700">{expense.createdBy || "—"}</span>
        </td>
        <td className="p-4 text-right">
          <button
            onClick={() => generateExpensePDF(expense)}
            className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-4 py-2 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5 inline-flex items-center gap-1"
            title="Télécharger le reçu PDF"
          >
            📄 PDF
          </button>
        </td>
      </tr>
    );
  };

  const mobileCardData = paginatedExpenses.map((expense) => ({
    id: expense.id,
    title: expense.title,
    subtitle: new Date(expense.date).toLocaleDateString("fr-FR"),
    description: expense.description || undefined,
    badge: {
      text: statusConfig[expense.status].label,
      color: statusConfig[expense.status].color,
    },
    details: [
      {
        icon: "/finance.png",
        label: "Montant",
        value: formatCurrency(expense.amount),
      },
      {
        icon: "/user.png",
        label: "Créé par",
        value: expense.createdBy || "Non renseigné",
      },
    ],
  }));

  return (
    <>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white/95 p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Ajouter une dépense</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 transition hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <form className="form-card shadow-none border-none p-0" onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="input-label">Titre</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="form-input"
                  required
                />
              </div>
              <div className="form-field">
                <label className="input-label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="form-textarea"
                  placeholder="Optionnel"
                />
              </div>
              <div className="form-field">
                <label className="input-label">Montant (TND)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, amount: e.target.value }))
                  }
                  className="form-input"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="form-primary-btn w-full justify-center disabled:opacity-50"
                >
                  {submitting ? "Ajout..." : "Ajouter"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="form-secondary-btn w-full justify-center"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft flex-1 m-4 mt-0 space-y-6 border border-slate-200/50">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">Gestion des Dépenses</h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              Contrôlez les engagements financiers et la trésorerie de l&apos;école.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
            <TableSearch />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowForm(true)}
                className="rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-sm font-semibold text-white hover:shadow-medium transition-all hover:-translate-y-0.5"
              >
                + Ajouter
              </button>
              <button
                onClick={async () => {
                  try {
                    const res = await fetch("/api/export/expenses");
                    if (!res.ok) throw new Error("Export failed");
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "expenses.csv";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                  } catch (err) {
                    console.error(err);
                    alert("Erreur lors de l'export CSV");
                  }
                }}
                className="rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:shadow-medium transition-all hover:-translate-y-0.5"
              >
                📊 Exporter
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border-2 border-slate-200/50 bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 hover:shadow-medium transition-all">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-wide text-slate-600 font-semibold">
                Total déclaré
              </p>
              <span className="text-2xl">💰</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(stats.totalAmount)}
            </p>
            <p className="text-xs text-slate-500 mt-1">{expenses.length} dépenses</p>
          </div>

          <div className="rounded-2xl border-2 border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-100/50 p-5 hover:shadow-medium transition-all">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-wide text-amber-700 font-semibold">
                En attente
              </p>
              <span className="text-2xl">⏳</span>
            </div>
            <p className="text-3xl font-bold text-amber-900">{stats.pending}</p>
            <p className="text-xs text-amber-600 mt-1">
              {expenses.length > 0 ? ((stats.pending / expenses.length) * 100).toFixed(0) : 0}% du total
            </p>
          </div>

          <div className="rounded-2xl border-2 border-emerald-200/50 bg-gradient-to-br from-emerald-50 to-green-100/50 p-5 hover:shadow-medium transition-all">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-wide text-emerald-700 font-semibold">
                Approuvées
              </p>
              <span className="text-2xl">✅</span>
            </div>
            <p className="text-3xl font-bold text-emerald-900">{stats.approved}</p>
            <p className="text-xs text-emerald-600 mt-1">
              {expenses.length > 0 ? ((stats.approved / expenses.length) * 100).toFixed(0) : 0}% approuvé
            </p>
          </div>
        </div>

        <div className="hidden md:block">
          {loading ? (
            <div className="py-10 text-center text-sm text-gray-500">
              Chargement des dépenses...
            </div>
          ) : (
            <>
              <Table
                colonnes={columns}
                afficherLigne={renderRow}
                donnees={paginatedExpenses}
              />
              <Pagination page={currentPage} count={totalCount} />
            </>
          )}
        </div>

        <div className="md:hidden">
          <MobileDataCards
            title="Dépenses"
            subtitle={`${totalCount} dépense${totalCount > 1 ? "s" : ""
              } suivie${totalCount > 1 ? "s" : ""}`}
            items={mobileCardData}
            totalCount={totalCount}
            showPagination={totalCount > ITEM_PER_PAGE}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </div>
      </div>
    </>
  );
}
