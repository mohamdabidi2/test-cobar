"use client";

import { useState } from "react";

interface ExamDetailsModalProps {
    exam: any;
    isOpen: boolean;
    onClose: () => void;
}

export const ExamDetailsModal = ({ exam, isOpen, onClose }: ExamDetailsModalProps) => {
    if (!isOpen || !exam) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="bg-gradient-to-r from-pink-600 to-rose-600 p-6 text-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">{exam.title}</h2>
                            <p className="text-pink-100">{exam.lesson.subject.name}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-pink-50 rounded-lg p-4">
                            <p className="text-sm text-pink-600 font-medium mb-1">Date et heure</p>
                            <p className="text-pink-900 font-semibold">
                                {new Intl.DateTimeFormat('fr-FR', {
                                    dateStyle: 'full',
                                    timeStyle: 'short'
                                }).format(new Date(exam.startTime))}
                            </p>
                        </div>

                        <div className="bg-rose-50 rounded-lg p-4">
                            <p className="text-sm text-rose-600 font-medium mb-1">Durée</p>
                            <p className="text-rose-900 font-semibold">
                                {Math.round((new Date(exam.endTime).getTime() - new Date(exam.startTime).getTime()) / (1000 * 60))} minutes
                            </p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 font-medium mb-1">Enseignant</p>
                        <p className="text-gray-900 font-semibold">
                            {exam.lesson.teacher.name} {exam.lesson.teacher.surname}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface AssignmentDetailsModalProps {
    assignment: any;
    isOpen: boolean;
    onClose: () => void;
}

export const AssignmentDetailsModal = ({ assignment, isOpen, onClose }: AssignmentDetailsModalProps) => {
    if (!isOpen || !assignment) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 text-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">{assignment.title}</h2>
                            <p className="text-cyan-100">{assignment.lesson.subject.name}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-cyan-50 rounded-lg p-4">
                            <p className="text-sm text-cyan-600 font-medium mb-1">Date de début</p>
                            <p className="text-cyan-900 font-semibold">
                                {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date(assignment.startDate))}
                            </p>
                        </div>

                        <div className="bg-blue-50 rounded-lg p-4">
                            <p className="text-sm text-blue-600 font-medium mb-1">Date limite</p>
                            <p className="text-blue-900 font-semibold">
                                {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date(assignment.dueDate))}
                            </p>
                        </div>
                    </div>

                    {assignment.content && (
                        <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-sm text-gray-600 font-medium mb-2">Description</p>
                            <p className="text-gray-900 whitespace-pre-wrap">{assignment.content}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

interface ResultDetailsModalProps {
    result: any;
    isOpen: boolean;
    onClose: () => void;
}

export const ResultDetailsModal = ({ result, isOpen, onClose }: ResultDetailsModalProps) => {
    if (!isOpen || !result) return null;

    const getGradeColor = (score: number) => {
        if (score >= 16) return { bg: 'bg-green-50', text: 'text-green-900', badge: 'bg-green-100 text-green-700' };
        if (score >= 12) return { bg: 'bg-blue-50', text: 'text-blue-900', badge: 'bg-blue-100 text-blue-700' };
        if (score >= 10) return { bg: 'bg-amber-50', text: 'text-amber-900', badge: 'bg-amber-100 text-amber-700' };
        return { bg: 'bg-red-50', text: 'text-red-900', badge: 'bg-red-100 text-red-700' };
    };

    const colors = getGradeColor(result.score);

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-6 text-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">
                                {result.exam?.title || result.assignment?.title || 'Évaluation'}
                            </h2>
                            <p className="text-amber-100">
                                {result.exam && 'Examen'}
                                {result.assignment && 'Devoir'}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <div className={`${colors.bg} rounded-lg p-6 text-center`}>
                        <p className="text-sm text-gray-600 font-medium mb-2">Note obtenue</p>
                        <p className={`text-5xl font-bold ${colors.text}`}>{result.score}/20</p>
                        <p className={`mt-3 inline-block px-4 py-1 rounded-full text-sm font-semibold ${colors.badge}`}>
                            {result.score >= 16 && 'Excellent'}
                            {result.score >= 12 && result.score < 16 && 'Bien'}
                            {result.score >= 10 && result.score < 12 && 'Passable'}
                            {result.score < 10 && 'Insuffisant'}
                        </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 font-medium mb-1">Date</p>
                        <p className="text-gray-900 font-semibold">
                            {result.exam && new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date(result.exam.startTime))}
                            {result.assignment && new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date(result.assignment.dueDate))}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
