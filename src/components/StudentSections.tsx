"use client";

import { useState } from "react";
import { ExamDetailsModal, AssignmentDetailsModal, ResultDetailsModal } from "./StudentDetailsModals";

interface StudentSectionsProps {
    exams: any[];
    assignments: any[];
    results: any[];
}

export default function StudentSections({ exams, assignments, results }: StudentSectionsProps) {
    const [selectedExam, setSelectedExam] = useState<any>(null);
    const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
    const [selectedResult, setSelectedResult] = useState<any>(null);

    return (
        <>
            {/* EXAMS SECTION */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
                <h2 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
                    <span className="text-2xl">📝</span> Examens à venir
                </h2>
                {exams.length > 0 ? (
                    <div className="space-y-3">
                        {exams.map((exam) => (
                            <div
                                key={exam.id}
                                onClick={() => setSelectedExam(exam)}
                                className="group relative overflow-hidden bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-xl p-4 hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer"
                            >
                                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-400/10 to-rose-400/10 rounded-full blur-2xl"></div>
                                <div className="relative">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-pink-900">{exam.title}</h3>
                                        <span className="px-2 py-1 bg-pink-200 text-pink-800 text-xs font-medium rounded-full">
                                            {exam.lesson.subject.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-pink-700">
                                        <div className="flex items-center gap-1">
                                            <span>📅</span>
                                            <span>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(exam.startTime))}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span>👨‍🏫</span>
                                            <span>{exam.lesson.teacher.name} {exam.lesson.teacher.surname}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-pink-600 mt-2">Cliquez pour plus de détails</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">Aucun examen à venir</p>
                )}
            </div>

            {/* ASSIGNMENTS SECTION */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
                <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
                    <span className="text-2xl">📚</span> Devoirs à la maison
                </h2>
                {assignments.length > 0 ? (
                    <div className="space-y-3">
                        {assignments.map((assignment) => (
                            <div
                                key={assignment.id}
                                onClick={() => setSelectedAssignment(assignment)}
                                className="group relative overflow-hidden bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-xl p-4 hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer"
                            >
                                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 rounded-full blur-2xl"></div>
                                <div className="relative">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-cyan-900">{assignment.title}</h3>
                                        <span className="px-2 py-1 bg-cyan-200 text-cyan-800 text-xs font-medium rounded-full">
                                            {assignment.lesson.subject.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-cyan-700">
                                        <span>⏰</span>
                                        <span>À rendre le {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }).format(new Date(assignment.dueDate))}</span>
                                    </div>
                                    {assignment.content && (
                                        <p className="mt-2 text-sm text-cyan-800 line-clamp-2">{assignment.content}</p>
                                    )}
                                    <p className="text-xs text-cyan-600 mt-2">Cliquez pour plus de détails</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">Aucun devoir en attente</p>
                )}
            </div>

            {/* RESULTS SECTION */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
                <h2 className="text-xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
                    <span className="text-2xl">🏆</span> Résultats récents
                </h2>
                {results.length > 0 ? (
                    <div className="space-y-3">
                        {results.map((result) => (
                            <div
                                key={result.id}
                                onClick={() => setSelectedResult(result)}
                                className="group relative overflow-hidden bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer"
                            >
                                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-400/10 to-orange-400/10 rounded-full blur-2xl"></div>
                                <div className="relative flex justify-between items-center">
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-amber-900 mb-1">
                                            {result.exam?.title || result.assignment?.title || 'Évaluation'}
                                        </h3>
                                        <p className="text-xs text-amber-700">
                                            {result.exam && `Examen - ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }).format(new Date(result.exam.startTime))}`}
                                            {result.assignment && `Devoir - ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }).format(new Date(result.assignment.dueDate))}`}
                                        </p>
                                        <p className="text-xs text-amber-600 mt-1">Cliquez pour plus de détails</p>
                                    </div>
                                    <div className={`text-2xl font-bold px-4 py-2 rounded-lg ${result.score >= 16 ? 'bg-green-100 text-green-700' :
                                            result.score >= 12 ? 'bg-blue-100 text-blue-700' :
                                                result.score >= 10 ? 'bg-amber-100 text-amber-700' :
                                                    'bg-red-100 text-red-700'
                                        }`}>
                                        {result.score}/20
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">Aucun résultat disponible</p>
                )}
            </div>

            {/* Modals */}
            <ExamDetailsModal
                exam={selectedExam}
                isOpen={!!selectedExam}
                onClose={() => setSelectedExam(null)}
            />
            <AssignmentDetailsModal
                assignment={selectedAssignment}
                isOpen={!!selectedAssignment}
                onClose={() => setSelectedAssignment(null)}
            />
            <ResultDetailsModal
                result={selectedResult}
                isOpen={!!selectedResult}
                onClose={() => setSelectedResult(null)}
            />
        </>
    );
}
