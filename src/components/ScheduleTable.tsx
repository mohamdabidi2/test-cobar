"use client";

import { ScheduleEvent, getSubjectColor } from "@/lib/scheduleUtils";

interface ScheduleTableProps {
    events: ScheduleEvent[];
    title?: string;
    showStats?: boolean;
}

// Jours de la semaine
const DAYS = [
    { key: 1, label: "Lundi" },
    { key: 2, label: "Mardi" },
    { key: 3, label: "Mercredi" },
    { key: 4, label: "Jeudi" },
    { key: 5, label: "Vendredi" },
    { key: 6, label: "Samedi" },
];

// Créneaux horaires (8h-17h avec intervalles de 2h)
const TIME_SLOTS = [
    "08:00",
    "10:00",
    "12:00",
    "14:00",
    "16:00"
];

const ScheduleTable = ({
    events,
    title = "Emploi du temps",
    showStats = false,
}: ScheduleTableProps) => {
    // Fonction pour obtenir les événements pour un jour et un créneau horaire
    const getEventsForDayAndTime = (dayOfWeek: number, timeSlot: string) => {
        const [slotHour] = timeSlot.split(':').map(Number);

        return events.filter(event => {
            const eventDay = event.start.getDay();
            const eventStartHour = event.start.getHours();

            // Vérifier si l'événement commence dans ce créneau de 2 heures
            const isInTimeSlot = eventDay === dayOfWeek &&
                eventStartHour >= slotHour &&
                eventStartHour < slotHour + 2;

            return isInTimeSlot;
        });
    };

    // Fonction pour calculer le nombre de créneaux qu'occupe un événement
    const getEventDuration = (event: ScheduleEvent) => {
        const durationMs = event.end.getTime() - event.start.getTime();
        const durationMinutes = durationMs / (1000 * 60);
        return Math.ceil(durationMinutes / 120); // Nombre de créneaux de 2 heures (120 minutes)
    };

    return (
        <div className="h-full flex flex-col">
            {/* En-tête avec titre et statistiques */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
                {showStats && (
                    <div className="flex gap-4 text-sm text-gray-600">
                        <span>{events.length} cours</span>
                        <span>{new Set(events.map(e => e.resource.subject)).size} matières</span>
                    </div>
                )}
            </div>

            {/* Table de l'emploi du temps */}
            <div className="flex-1 overflow-auto">
                <table className="w-full border-collapse bg-white rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr className="bg-gradient-to-r from-blue-500 to-indigo-600">
                            <th className="sticky left-0 z-20 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold p-3 text-sm border border-blue-400 min-w-[100px]">
                                Jour / Heure
                            </th>
                            {TIME_SLOTS.map((time) => (
                                <th
                                    key={time}
                                    className="text-white font-semibold p-2 text-xs border border-blue-400 min-w-[120px]"
                                >
                                    {time}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {DAYS.map((day) => (
                            <tr key={day.key} className="hover:bg-gray-50 transition-colors">
                                <td className="sticky left-0 z-10 bg-gradient-to-r from-gray-100 to-gray-50 font-semibold p-3 text-sm border border-gray-200">
                                    {day.label}
                                </td>
                                {TIME_SLOTS.map((timeSlot, timeIndex) => {
                                    const eventsInSlot = getEventsForDayAndTime(day.key, timeSlot);

                                    // Vérifier si cette cellule est occupée par un événement précédent
                                    const isPreviousEventExtending = TIME_SLOTS.slice(0, timeIndex).some((prevTime, prevIndex) => {
                                        const prevEvents = getEventsForDayAndTime(day.key, prevTime);
                                        return prevEvents.some(event => {
                                            const duration = getEventDuration(event);
                                            return prevIndex + duration > timeIndex;
                                        });
                                    });

                                    if (isPreviousEventExtending) {
                                        return null; // Cette cellule est déjà occupée
                                    }

                                    if (eventsInSlot.length > 0) {
                                        const event = eventsInSlot[0];
                                        const subjectColor = getSubjectColor(event.resource.subject);
                                        const duration = getEventDuration(event);

                                        return (
                                            <td
                                                key={timeSlot}
                                                colSpan={duration}
                                                className="border border-gray-200 p-0 relative group"
                                            >
                                                <div
                                                    className="h-full p-2 rounded-md m-0.5"
                                                    style={{
                                                        backgroundColor: subjectColor.backgroundColor,
                                                        borderLeft: `4px solid ${subjectColor.borderColor}`,
                                                    }}
                                                >
                                                    <div
                                                        className="font-semibold text-xs truncate"
                                                        style={{ color: subjectColor.textColor }}
                                                    >
                                                        {event.title}
                                                    </div>
                                                    {event.resource && (
                                                        <div
                                                            className="text-xs truncate opacity-80 mt-0.5"
                                                            style={{ color: subjectColor.textColor }}
                                                        >
                                                            {event.resource.teacher}
                                                        </div>
                                                    )}
                                                    <div
                                                        className="text-xs opacity-70 mt-0.5"
                                                        style={{ color: subjectColor.textColor }}
                                                    >
                                                        {event.start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} -
                                                        {event.end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </td>
                                        );
                                    }

                                    return (
                                        <td
                                            key={timeSlot}
                                            className="border border-gray-200 p-2 bg-white hover:bg-gray-50 transition-colors min-h-[60px]"
                                        >
                                            {/* Cellule vide */}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ScheduleTable;
