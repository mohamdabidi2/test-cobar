"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Session {
    id: number;
    name: string;
    status: "ACTIVE" | "INACTIVE";
}

const SessionSwitcher = ({ sessions, currentSessionId }: { sessions: Session[]; currentSessionId?: number }) => {
    const router = useRouter();
    const [selectedSession, setSelectedSession] = useState<number | undefined>(currentSessionId);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // If no session selected, default to active session
        if (!selectedSession && sessions.length > 0) {
            const activeSession = sessions.find(s => s.status === "ACTIVE");
            if (activeSession) {
                setSelectedSession(activeSession.id);
            }
        }
    }, [sessions, selectedSession]);

    const handleSessionChange = (sessionId: number) => {
        setSelectedSession(sessionId);
        setIsOpen(false);

        // Store in localStorage for persistence
        localStorage.setItem("selectedSessionId", sessionId.toString());

        // Refresh the page to update data
        router.refresh();
    };

    const currentSession = sessions.find(s => s.id === selectedSession);
    const activeSessions = sessions.filter(s => s.status === "ACTIVE");
    const inactiveSessions = sessions.filter(s => s.status === "INACTIVE");

    if (sessions.length === 0) {
        return null;
    }

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 backdrop-blur-sm border border-slate-200 shadow-soft hover:shadow-medium transition-all duration-200"
            >
                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <div className="flex flex-col items-start">
                    <span className="text-xs text-slate-500 font-medium">Session</span>
                    <span className="text-sm font-bold text-slate-900">
                        {currentSession?.name || "Sélectionner"}
                    </span>
                </div>
                <svg
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-large border border-slate-200 z-50 overflow-hidden">
                        <div className="p-2 max-h-96 overflow-y-auto">
                            {activeSessions.length > 0 && (
                                <div className="mb-2">
                                    <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        Sessions actives
                                    </div>
                                    {activeSessions.map((session) => (
                                        <button
                                            key={session.id}
                                            onClick={() => handleSessionChange(session.id)}
                                            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-200 ${selectedSession === session.id
                                                    ? "bg-gradient-to-r from-primary-500 to-purple-500 text-white font-semibold shadow-soft"
                                                    : "hover:bg-slate-50 text-slate-700"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">{session.name}</span>
                                                {selectedSession === session.id && (
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {inactiveSessions.length > 0 && (
                                <div>
                                    <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        Sessions inactives
                                    </div>
                                    {inactiveSessions.map((session) => (
                                        <button
                                            key={session.id}
                                            onClick={() => handleSessionChange(session.id)}
                                            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-200 ${selectedSession === session.id
                                                    ? "bg-slate-200 text-slate-900 font-semibold"
                                                    : "hover:bg-slate-50 text-slate-500"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">{session.name}</span>
                                                {selectedSession === session.id && (
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SessionSwitcher;
