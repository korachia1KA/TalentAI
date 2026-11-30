// src/components/entretien/MiniCalendrier.tsx
import { useState } from 'react';
import { Entretien } from '@/api/entretienApi';
import { FaChevronLeft, FaChevronRight, FaPlus, FaCalendarDay } from 'react-icons/fa';

interface MiniCalendrierProps {
    entretiens: Entretien[];
    currentDate: Date;
    onDateChange: (date: Date) => void;
    onDayClick: (date: Date) => void;
    onAddEvent: () => void;
    loading?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
    PLANIFIE: '#f59e0b',
    CONFIRME: '#3b82f6',
    TERMINE: '#10b981',
    ANNULE: '#ef4444',
};

const STATUS_LABELS: Record<string, string> = {
    PLANIFIE: 'Planifié',
    CONFIRME: 'Confirmé',
    TERMINE: 'Terminé',
    ANNULE: 'Annulé',
};

export function MiniCalendrier({
                                   entretiens,
                                   currentDate,
                                   onDateChange,
                                   onDayClick,
                                   onAddEvent,
                                   loading = false,
                               }: MiniCalendrierProps) {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const getEventsForDay = (date: Date) => {
        return entretiens.filter(e => {
            const eventDate = new Date(e.dateHeure);
            return eventDate.getDate() === date.getDate() &&
                eventDate.getMonth() === date.getMonth() &&
                eventDate.getFullYear() === date.getFullYear();
        });
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    const isSelected = (date: Date) => {
        return date.getDate() === selectedDate.getDate() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getFullYear() === selectedDate.getFullYear();
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startDayOfWeek = firstDay.getDay();

        const days = [];
        const prevMonthDays = new Date(year, month, 0).getDate();

        for (let i = startDayOfWeek - 1; i >= 0; i--) {
            days.push({
                date: new Date(year, month - 1, prevMonthDays - i),
                isCurrentMonth: false,
                day: prevMonthDays - i
            });
        }

        for (let i = 1; i <= daysInMonth; i++) {
            days.push({
                date: new Date(year, month, i),
                isCurrentMonth: true,
                day: i
            });
        }

        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) {
            days.push({
                date: new Date(year, month + 1, i),
                isCurrentMonth: false,
                day: i
            });
        }

        return days;
    };

    const getMonthName = (date: Date) => {
        return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    };

    const changeMonth = (delta: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + delta);
        onDateChange(newDate);
    };

    const goToToday = () => {
        const today = new Date();
        onDateChange(today);
        setSelectedDate(today);
    };

    const weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const days = getDaysInMonth(currentDate);

    const todayEvents = getEventsForDay(new Date());

    return (
        <div className="space-y-4">
            {/* CARD CALENDRIER UNIQUE avec légende intégrée */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-xl shadow-gray-200/20 dark:shadow-gray-800/20 overflow-hidden backdrop-blur-sm">
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-800/30 dark:to-gray-900/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => changeMonth(-1)}
                                className="p-1.5 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 rounded-lg transition-all duration-200 group"
                            >
                                <FaChevronLeft className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                            </button>
                            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 min-w-[120px] text-center">
                                {getMonthName(currentDate)}
                            </span>
                            <button
                                onClick={() => changeMonth(1)}
                                className="p-1.5 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 rounded-lg transition-all duration-200 group"
                            >
                                <FaChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                            </button>
                        </div>
                        <button
                            onClick={goToToday}
                            className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-1 rounded-lg transition-all duration-200"
                        >
                            Aujourd'hui
                        </button>
                    </div>
                </div>

                {/* Corps du calendrier */}
                <div className="p-4">
                    {/* Jours de la semaine */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {weekDays.map((day) => (
                            <div
                                key={day}
                                className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Jours */}
                    <div className="grid grid-cols-7 gap-1">
                        {days.map((day, index) => {
                            const dayEvents = getEventsForDay(day.date);
                            const isCurrentDay = isToday(day.date);
                            const isSelectedDay = isSelected(day.date);
                            const hasEvents = dayEvents.length > 0;
                            const isCurrentMonth = day.isCurrentMonth;

                            return (
                                <div
                                    key={index}
                                    onClick={() => {
                                        setSelectedDate(day.date);
                                        onDayClick(day.date);
                                    }}
                                    className={`
                                        relative flex items-center justify-center
                                        w-full aspect-square rounded-xl cursor-pointer transition-all duration-200
                                        ${isCurrentMonth ? 'hover:bg-gray-100/80 dark:hover:bg-gray-800/80' : 'opacity-30'}
                                        ${isCurrentDay ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25' : ''}
                                        ${isSelectedDay && !isCurrentDay ? 'bg-gray-100 dark:bg-gray-800 ring-2 ring-gray-200 dark:ring-gray-700' : ''}
                                        ${isCurrentMonth && !isCurrentDay && !isSelectedDay ? 'hover:ring-2 hover:ring-gray-200 dark:hover:ring-gray-700' : ''}
                                    `}
                                >
                                    <span className={`
                                        text-xs font-medium
                                        ${isCurrentDay ? 'text-white' : 'text-gray-700 dark:text-gray-300'}
                                        ${!isCurrentMonth ? 'text-gray-400 dark:text-gray-500' : ''}
                                    `}>
                                        {day.day}
                                    </span>
                                    {hasEvents && !isCurrentDay && (
                                        <div className="absolute bottom-1.5 flex gap-0.5">
                                            {dayEvents.slice(0, 3).map((event, i) => (
                                                <div
                                                    key={i}
                                                    className="w-1.5 h-1.5 rounded-full transition-all duration-200"
                                                    style={{ backgroundColor: STATUS_COLORS[event.statut] || '#6b7280' }}
                                                />
                                            ))}
                                            {dayEvents.length > 3 && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                                            )}
                                        </div>
                                    )}
                                    {isCurrentDay && hasEvents && (
                                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                                            {dayEvents.slice(0, 2).map((event, i) => (
                                                <div
                                                    key={i}
                                                    className="w-1 h-1 rounded-full bg-white/70"
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Séparateur */}
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        {/* LÉGENDE - Chaque élément sur sa propre ligne */}
                        <div className="space-y-2">
                            {/* Titre de la légende */}
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                                    Statut
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                                    <FaCalendarDay className="w-3.5 h-3.5 text-gray-400" />
                                    {todayEvents.length} aujourd'hui
                                </span>
                            </div>

                            {/* Liste des statuts - chaque ligne un statut */}
                            <div className="space-y-1.5">
                                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                                    <div
                                        key={key}
                                        className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 px-1 py-1 rounded-lg hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-all duration-200"
                                    >
                                        <span
                                            className="w-3 h-3 rounded-full shadow-sm flex-shrink-0"
                                            style={{ backgroundColor: STATUS_COLORS[key] }}
                                        />
                                        <span className="font-medium">{label}</span>
                                        <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto">
                                            {entretiens.filter(e => e.statut === key).length}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                   
                </div>
            </div>
        </div>
    );
}