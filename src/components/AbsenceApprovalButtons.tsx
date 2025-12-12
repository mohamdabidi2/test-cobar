"use client";

import { useState } from "react";
import { updateTeacherAbsenceStatus } from "@/lib/actions";

type Absence = {
    id: number;
    date: Date;
    reason: string | null;
    status: string;
    teacher: { id: string; name: string; surname: string };
};

export default function AbsenceApprovalButtons({ absence, role }: { absence: Absence; role?: string }) {
    const [loading, setLoading] = useState(false);

    const handleStatusUpdate = async (status: 'APPROVED' | 'REJECTED') => {
        setLoading(true);
        try {
            const result = await updateTeacherAbsenceStatus({ success: false, error: false }, {
                id: absence.id,
                status
            });

            if (result.success) {
                alert(`Absence ${status === 'APPROVED' ? 'approuvée' : 'rejetée'} avec succès!`);
                window.location.reload();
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

    const getStatusBadge = () => {
        switch (absence.status) {
            case 'APPROVED':
                return (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700">
                        ✅ Approuvée
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-rose-100 to-red-100 text-rose-700">
                        ❌ Rejetée
                    </span>
                );
            default:
                return (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700">
                        ⏳ En attente
                    </span>
                );
        }
    };

    const canApprove = role === 'admin' || role === 'directeur' || role === 'administrateur' || role === 'administration';

    return (
        <div className="flex items-center gap-2">
            {getStatusBadge()}
            {absence.status === 'PENDING' && canApprove && (
                <>
                    <button
                        onClick={() => handleStatusUpdate('APPROVED')}
                        disabled={loading}
                        className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50"
                        title="Approuver"
                    >
                        ✅
                    </button>
                    <button
                        onClick={() => handleStatusUpdate('REJECTED')}
                        disabled={loading}
                        className="bg-gradient-to-r from-rose-600 to-rose-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50"
                        title="Rejeter"
                    >
                        ❌
                    </button>
                </>
            )}
        </div>
    );
}
