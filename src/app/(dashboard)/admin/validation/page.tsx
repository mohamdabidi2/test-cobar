"use client";

import { useState, useEffect } from "react";
import { getAllExpenses, updateExpenseStatus } from "@/lib/actions";
import { Expense } from "@prisma/client";
import jsPDF from "jspdf";

export default function ValidationPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const data = await getAllExpenses();
        setExpenses(data);
      } catch (error) {
        console.error('Erreur lors du chargement des dépenses:', error);
      }
    };
    fetchExpenses();
  }, []);

  const handleStatusUpdate = async (expenseId: number, newStatus: 'APPROVED' | 'REJECTED') => {
    setLoading(true);
    try {
      const result = await updateExpenseStatus({ success: false, error: false }, {
        expenseId,
        status: newStatus
      });

      if (result.success) {
        const data = await getAllExpenses();
        setExpenses(data);
        alert(`Dépense ${newStatus === 'APPROVED' ? 'approuvée' : 'rejetée'} avec succès!`);
      } else {
        alert('Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la mise à jour du statut');
    } finally {
      setLoading(false);
    }
  };

  const generateExpensePDF = (expense: Expense) => {
    const doc = new jsPDF();

    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("GEOX School", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Reçu de Dépense", 105, 30, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Reçu N°: ${expense.id}`, 20, 50);
    doc.text(`Date: ${new Date(expense.date).toLocaleDateString('fr-FR')}`, 150, 50);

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

    doc.setFillColor(248, 250, 252);
    doc.rect(15, 120, 180, 40, 'F');

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Détails Financiers", 20, 130);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Montant: ${expense.amount.toFixed(2)} TND`, 20, 140);

    const statusText = expense.status === 'APPROVED' ? 'Approuvée' : expense.status === 'REJECTED' ? 'Rejetée' : 'En attente';
    doc.text(`Statut: ${statusText}`, 20, 150);

    if (expense.status === 'APPROVED') {
      doc.setFillColor(16, 185, 129);
    } else if (expense.status === 'REJECTED') {
      doc.setFillColor(239, 68, 68);
    } else {
      doc.setFillColor(245, 158, 11);
    }
    doc.rect(70, 145, 30, 6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text(statusText, 85, 149.5, { align: "center" });
    doc.setTextColor(0, 0, 0);

    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Document officiel - GEOX School", 105, 270, { align: "center" });
    doc.text("GEOX School - Excellence en Éducation", 105, 275, { align: "center" });
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 105, 280, { align: "center" });

    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(0.5);
    doc.rect(10, 45, 190, 120);

    const fileName = `Depense_${expense.title.replace(/[^a-zA-Z0-9]/g, '_')}_${expense.id}.pdf`;
    doc.save(fileName);
  };

  const pendingExpenses = expenses.filter(e => e.status === 'PENDING');
  const approvedExpenses = expenses.filter(e => e.status === 'APPROVED');
  const rejectedExpenses = expenses.filter(e => e.status === 'REJECTED');

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const pendingAmount = pendingExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft flex-1 m-4 mt-0 space-y-6 border border-slate-200/50">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
          ⚖️ Validation des Dépenses
        </h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Gérez l&apos;approbation et le rejet des dépenses en attente
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border-2 border-slate-200/50 bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-slate-600 font-semibold">
              Total
            </p>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{expenses.length}</p>
          <p className="text-xs text-slate-500 mt-1">{totalAmount.toFixed(2)} TND</p>
        </div>

        <div className="rounded-2xl border-2 border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-amber-700 font-semibold">
              En attente
            </p>
            <span className="text-2xl">⏳</span>
          </div>
          <p className="text-3xl font-bold text-amber-900">{pendingExpenses.length}</p>
          <p className="text-xs text-amber-600 mt-1">{pendingAmount.toFixed(2)} TND</p>
        </div>

        <div className="rounded-2xl border-2 border-emerald-200/50 bg-gradient-to-br from-emerald-50 to-green-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-emerald-700 font-semibold">
              Approuvées
            </p>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-3xl font-bold text-emerald-900">{approvedExpenses.length}</p>
          <p className="text-xs text-emerald-600 mt-1">
            {expenses.length > 0 ? ((approvedExpenses.length / expenses.length) * 100).toFixed(0) : 0}% approuvé
          </p>
        </div>

        <div className="rounded-2xl border-2 border-rose-200/50 bg-gradient-to-br from-rose-50 to-red-100/50 p-5 hover:shadow-medium transition-all">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-wide text-rose-700 font-semibold">
              Rejetées
            </p>
            <span className="text-2xl">❌</span>
          </div>
          <p className="text-3xl font-bold text-rose-900">{rejectedExpenses.length}</p>
          <p className="text-xs text-rose-600 mt-1">
            {expenses.length > 0 ? ((rejectedExpenses.length / expenses.length) * 100).toFixed(0) : 0}% rejeté
          </p>
        </div>
      </div>

      {/* Pending Expenses Section */}
      <div>
        <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center gap-2">
          <span>⏳</span> Dépenses en attente de validation
        </h2>
        {pendingExpenses.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <span className="text-6xl mb-4 block">✨</span>
            <p className="text-slate-500 font-medium">Aucune dépense en attente</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingExpenses.map((expense) => (
              <div key={expense.id} className="border-2 border-amber-200/50 rounded-2xl p-5 bg-gradient-to-br from-amber-50/50 to-orange-50/30 hover:shadow-medium transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-slate-900">{expense.title}</h3>
                    {expense.description && (
                      <p className="text-slate-600 mt-2">{expense.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-3">
                      <span className="px-3 py-1 rounded-full bg-gradient-to-r from-slate-100 to-slate-200 text-slate-900 text-sm font-bold">
                        💰 {expense.amount.toFixed(2)} TND
                      </span>
                      <span className="text-sm text-slate-600">
                        📅 {new Date(expense.date).toLocaleDateString('fr-FR')}
                      </span>
                      <span className="text-sm text-slate-600">
                        👤 {expense.createdBy}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleStatusUpdate(expense.id, 'APPROVED')}
                      disabled={loading}
                      className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-4 py-2 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50 font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
                    >
                      ✅ Approuver
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(expense.id, 'REJECTED')}
                      disabled={loading}
                      className="bg-gradient-to-r from-rose-600 to-rose-500 text-white px-4 py-2 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50 font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
                    >
                      ❌ Rejeter
                    </button>
                    <button
                      onClick={() => generateExpensePDF(expense)}
                      className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
                    >
                      📄 PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Expenses Table */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-4">📋 Toutes les dépenses</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-100 to-slate-50 border-b-2 border-slate-200">
                <th className="text-left p-4 font-bold text-slate-700">Titre</th>
                <th className="text-left p-4 font-bold text-slate-700">Description</th>
                <th className="text-left p-4 font-bold text-slate-700">Montant</th>
                <th className="text-left p-4 font-bold text-slate-700">Statut</th>
                <th className="text-left p-4 font-bold text-slate-700">Date</th>
                <th className="text-left p-4 font-bold text-slate-700">Créé par</th>
                <th className="text-right p-4 font-bold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center p-12 text-slate-500">
                    Aucune dépense enregistrée
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-slate-200/50 hover:bg-blue-50/30 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{expense.title}</td>
                    <td className="p-4 text-slate-600 max-w-xs truncate">
                      {expense.description || '-'}
                    </td>
                    <td className="p-4 font-bold text-slate-900">{expense.amount.toFixed(2)} TND</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${expense.status === 'APPROVED'
                          ? 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700'
                          : expense.status === 'REJECTED'
                            ? 'bg-gradient-to-r from-rose-100 to-red-100 text-rose-700'
                            : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700'
                        }`}>
                        {expense.status === 'APPROVED' && '✅ Approuvée'}
                        {expense.status === 'REJECTED' && '❌ Rejetée'}
                        {expense.status === 'PENDING' && '⏳ En attente'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700">
                      {new Date(expense.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="p-4 text-slate-700">{expense.createdBy}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => generateExpensePDF(expense)}
                          className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5"
                          title="Télécharger PDF"
                        >
                          📄
                        </button>
                        {expense.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(expense.id, 'APPROVED')}
                              disabled={loading}
                              className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50"
                              title="Approuver"
                            >
                              ✅
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(expense.id, 'REJECTED')}
                              disabled={loading}
                              className="bg-gradient-to-r from-rose-600 to-rose-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50"
                              title="Rejeter"
                            >
                              ❌
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
