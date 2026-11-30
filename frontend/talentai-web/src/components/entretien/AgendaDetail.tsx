// src/components/entretien/AgendaDetail.tsx
import { useState } from 'react';
import { Entretien } from '@/api/entretienApi';
import { useNavigate } from 'react-router-dom';
import {
    FaChevronLeft,
    FaChevronRight,
    FaSearch,
    FaTimes,
    FaClock,
    FaMapMarkerAlt,
    FaVideo,
    FaFilter,
    FaCalendarAlt,
    FaTh,
    FaList,
    FaChevronDown,
    FaUser,
    FaBuilding,
    FaCalendarCheck,
    FaArrowRight
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

type ViewMode = 'month' | 'week' | 'list';
type FilterType = 'ALL' | 'PLANIFIE' | 'CONFIRME' | 'TERMINE' | 'ANNULE';

const STATUS_COLORS: Record<string, string> = {
    PLANIFIE: '#f59e0b',
    CONFIRME: '#3b82f6',
    TERMINE: '#10b981',
    ANNULE: '#ef4444',
};

const STATUS_BG_COLORS: Record<string, string> = {
    PLANIFIE: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    CONFIRME: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    TERMINE: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    ANNULE: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
};

const STATUS_LABELS: Record<string, string> = {
    PLANIFIE: 'Planifié',
    CONFIRME: 'Confirmé',
    TERMINE: 'Terminé',
    ANNULE: 'Annulé',
};

const TYPE_ICONS: Record<string, string> = {
    PHYSIQUE: '📍',
    VIDEO: '🎥',
    PHONE: '📞',
};

interface AgendaDetailProps {
    entretiens: Entretien[];
    currentDate: Date;
    onDateChange: (date: Date) => void;
    loading?: boolean;
    onAddEvent?: () => void;
}

export function AgendaDetail({
    entretiens,
    currentDate,
    onDateChange,
    loading = false,
    onAddEvent,
}: AgendaDetailProps) {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<ViewMode>('month');
    const [filter, setFilter] = useState<FilterType>('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilterDropdown, setShowFilterDropdown] = useState(false);

    const getStatusColor = (statut: string) => STATUS_COLORS[statut] || '#6b7280';
    const getStatusLabel = (statut: string) => STATUS_LABELS[statut] || statut;
    const getStatusBg = (statut: string) => STATUS_BG_COLORS[statut] || 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400';
    const getTypeIcon = (type: string) => TYPE_ICONS[type] || '📅';

    const filteredEntretiens = entretiens.filter(e => {
        if (filter !== 'ALL' && e.statut !== filter) return false;
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return e.type?.toLowerCase().includes(search) ||
                e.statut?.toLowerCase().includes(search) ||
                e.offreId?.toString().includes(search) ||
                e.candidatNom?.toLowerCase().includes(search) ||
                e.recruteurNom?.toLowerCase().includes(search);
        }
        return true;
    });

    const changeMonth = (delta: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + delta);
        onDateChange(newDate);
    };

    const changeWeek = (delta: number) => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + delta * 7);
        onDateChange(newDate);
    };

    const goToToday = () => {
        onDateChange(new Date());
    };

    const getMonthName = (date: Date) => {
        return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    };

    const handleEventClick = (entretien: Entretien) => {
        navigate(`/entretiens/${entretien.id}`);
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

    const getEventsForDay = (date: Date) => {
        return filteredEntretiens.filter(e => {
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

    const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const days = getDaysInMonth(currentDate);

    const getWeekDays = (date: Date) => {
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay() + 1);
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(d.getDate() + i);
            days.push(d);
        }
        return days;
    };

    const weekDaysList = getWeekDays(currentDate);
    const weekStart = weekDaysList[0];
    const weekEnd = weekDaysList[6];

    const groupedEvents = filteredEntretiens.reduce((acc, event) => {
        const date = new Date(event.dateHeure).toDateString();
        if (!acc[date]) acc[date] = [];
        acc[date].push(event);
        return acc;
    }, {} as Record<string, Entretien[]>);

    const sortedDates = Object.keys(groupedEvents).sort((a, b) =>
        new Date(a).getTime() - new Date(b).getTime()
    );

    const getWeekRange = () => {
        return `${weekStart.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    };

    const getTimeSlot = (date: Date) => {
        const hours = date.getHours();
        if (hours < 12) return 'Matin';
        if (hours < 14) return 'Midi';
        if (hours < 18) return 'Après-midi';
        return 'Soir';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-xl shadow-gray-200/20 dark:shadow-gray-800/20 overflow-hidden backdrop-blur-sm"
        >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-800/30 dark:to-gray-900/30">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        {/* Navigation */}
                        <div className="flex items-center gap-1 bg-gray-100/80 dark:bg-gray-800/80 rounded-xl p-0.5">
                            <button
                                onClick={() => {
                                    if (viewMode === 'month') changeMonth(-1);
                                    else if (viewMode === 'week') changeWeek(-1);
                                }}
                                className="p-1.5 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 rounded-lg transition-all duration-200 group"
                            >
                                <FaChevronLeft className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                            </button>
                            <button
                                onClick={goToToday}
                                className="px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50/80 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                            >
                                Aujourd'hui
                            </button>
                            <button
                                onClick={() => {
                                    if (viewMode === 'month') changeMonth(1);
                                    else if (viewMode === 'week') changeWeek(1);
                                }}
                                className="p-1.5 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 rounded-lg transition-all duration-200 group"
                            >
                                <FaChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                            </button>
                        </div>

                        {/* Titre */}
                        <div className="flex items-center gap-2">
                            <FaCalendarAlt className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                {viewMode === 'month' && getMonthName(currentDate)}
                                {viewMode === 'week' && getWeekRange()}
                                {viewMode === 'list' && 'Tous les événements'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        {/* View Toggle */}
                        <div className="flex bg-gray-100/80 dark:bg-gray-800/80 rounded-xl p-0.5">
                            {(['month', 'week', 'list'] as ViewMode[]).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setViewMode(mode)}
                                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                                        viewMode === mode
                                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-lg shadow-gray-200/50 dark:shadow-gray-900/50'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                    }`}
                                >
                                    {mode === 'month' && <FaTh className="w-3 h-3" />}
                                    {mode === 'week' && <FaCalendarAlt className="w-3 h-3" />}
                                    {mode === 'list' && <FaList className="w-3 h-3" />}
                                    {mode === 'month' && 'Mois'}
                                    {mode === 'week' && 'Semaine'}
                                    {mode === 'list' && 'Liste'}
                                </button>
                            ))}
                        </div>

                        {/* Filter Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100/80 dark:bg-gray-800/80 rounded-xl hover:bg-gray-200/80 dark:hover:bg-gray-700/80 transition-all duration-200"
                            >
                                <FaFilter className="w-3 h-3 text-gray-400" />
                                {filter === 'ALL' ? 'Tous' : getStatusLabel(filter)}
                                <FaChevronDown className="w-2.5 h-2.5 text-gray-400" />
                            </button>
                            <AnimatePresence>
                                {showFilterDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 mt-1.5 w-40 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl shadow-gray-200/50 dark:shadow-gray-900/50 py-1 z-10 overflow-hidden"
                                    >
                                        {(['ALL', 'PLANIFIE', 'CONFIRME', 'TERMINE', 'ANNULE'] as FilterType[]).map((f) => (
                                            <button
                                                key={f}
                                                onClick={() => {
                                                    setFilter(f);
                                                    setShowFilterDropdown(false);
                                                }}
                                                className={`w-full px-4 py-2 text-left text-xs transition-all duration-200 ${
                                                    filter === f
                                                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    {f !== 'ALL' && (
                                                        <span
                                                            className="w-2 h-2 rounded-full"
                                                            style={{ backgroundColor: STATUS_COLORS[f] }}
                                                        />
                                                    )}
                                                    {f === 'ALL' ? 'Tous' : getStatusLabel(f)}
                                                </span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Rechercher..."
                                className="pl-9 pr-8 py-1.5 text-xs border border-gray-200/80 dark:border-gray-600/80 rounded-xl bg-gray-50/80 dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 w-28 sm:w-40"
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                                >
                                    <FaTimes className="w-3 h-3" />
                                </button>
                            )}
                        </div>

                        {/* Count */}
                        <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100/80 dark:bg-gray-800/80 px-2.5 py-1 rounded-lg">
                            {filteredEntretiens.length}
                        </span>
                    </div>
                </div>
            </div>

            {/* ============================================================
                VUE MOIS
            ============================================================ */}
            {viewMode === 'month' && (
                <div className="p-5">
                    <div className="grid grid-cols-7 gap-1.5 mb-3">
                        {weekDays.map((day) => (
                            <div key={day} className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider py-1">
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                        {days.map((day, index) => {
                            const dayEvents = getEventsForDay(day.date);
                            const isCurrentDay = isToday(day.date);
                            const isCurrentMonth = day.isCurrentMonth;

                            return (
                                <motion.div
                                    key={index}
                                    whileHover={{ scale: isCurrentMonth ? 1.02 : 1 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`
                                        min-h-[68px] sm:min-h-[84px] p-2 rounded-xl
                                        ${isCurrentMonth ? 'hover:bg-gray-50/80 dark:hover:bg-gray-800/50 cursor-pointer' : 'opacity-30'}
                                        ${isCurrentDay ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 ring-2 ring-blue-500 dark:ring-blue-400' : ''}
                                        ${!isCurrentMonth ? 'bg-gray-50/30 dark:bg-gray-800/30' : ''}
                                        transition-all duration-200
                                    `}
                                    onClick={() => {
                                        if (isCurrentMonth) onDayClick(day.date);
                                    }}
                                >
                                    <div className={`
                                        text-xs font-medium mb-1
                                        ${isCurrentDay ? 'text-blue-700 dark:text-blue-300 font-bold' : 'text-gray-700 dark:text-gray-300'}
                                        ${!isCurrentMonth ? 'text-gray-400 dark:text-gray-500' : ''}
                                    `}>
                                        {day.day}
                                    </div>
                                    <div className="space-y-0.5">
                                        {dayEvents.slice(0, 3).map((event) => (
                                            <div
                                                key={event.id}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEventClick(event);
                                                }}
                                                className="text-[8px] px-1.5 py-0.5 rounded-md truncate text-white cursor-pointer hover:opacity-85 transition-opacity duration-200 flex items-center gap-0.5 shadow-sm"
                                                style={{ backgroundColor: getStatusColor(event.statut) }}
                                            >
                                                <span className="flex-shrink-0">{getTypeIcon(event.type)}</span>
                                                <span className="truncate">{event.type}</span>
                                            </div>
                                        ))}
                                        {dayEvents.length > 3 && (
                                            <div className="text-[7px] text-gray-400 dark:text-gray-500 font-medium px-1">
                                                +{dayEvents.length - 3}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ============================================================
                VUE SEMAINE - VERTICAL (chaque jour sur une ligne)
            ============================================================ */}
            {viewMode === 'week' && (
                <div className="p-5 max-h-[600px] overflow-y-auto">
                    <div className="space-y-3">
                        {weekDaysList.map((day, index) => {
                            const dayEvents = filteredEntretiens.filter(e => {
                                const eventDate = new Date(e.dateHeure);
                                return eventDate.getDate() === day.getDate() &&
                                    eventDate.getMonth() === day.getMonth() &&
                                    eventDate.getFullYear() === day.getFullYear();
                            });
                            const isCurrentDay = isToday(day);

                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`
                                        rounded-xl p-4 border transition-all duration-200
                                        ${isCurrentDay 
                                            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-300 dark:border-blue-700 shadow-lg shadow-blue-500/10' 
                                            : 'bg-gray-50/50 dark:bg-gray-800/30 border-gray-200/80 dark:border-gray-700/80 hover:border-gray-300 dark:hover:border-gray-600'
                                        }
                                    `}
                                >
                                    {/* En-tête du jour */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`
                                                text-sm font-semibold min-w-[100px]
                                                ${isCurrentDay ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}
                                            `}>
                                                {weekDays[index]}
                                            </div>
                                            <div className={`
                                                text-sm font-medium px-3 py-1 rounded-lg
                                                ${isCurrentDay 
                                                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' 
                                                    : 'bg-gray-200/80 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300'
                                                }
                                            `}>
                                                {day.getDate()} {day.toLocaleDateString('fr-FR', { month: 'short' })}
                                            </div>
                                            {isCurrentDay && (
                                                <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 bg-blue-100/80 dark:bg-blue-900/30 px-2.5 py-0.5 rounded-full">
                                                    ● Aujourd'hui
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-400 dark:text-gray-500">
                                            {dayEvents.length} événement{dayEvents.length > 1 ? 's' : ''}
                                        </div>
                                    </div>

                                    {/* Événements du jour */}
                                    {dayEvents.length === 0 ? (
                                        <div className="text-center py-4">
                                            <p className="text-xs text-gray-400 dark:text-gray-500">
                                                Aucun entretien prévu ce jour
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {dayEvents.map((event) => (
                                                <motion.div
                                                    key={event.id}
                                                    whileHover={{ scale: 1.005, x: 4 }}
                                                    onClick={() => handleEventClick(event)}
                                                    className="flex items-center gap-4 p-3 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200/80 dark:border-gray-700/80 hover:shadow-xl hover:border-blue-300/50 dark:hover:border-blue-700/50 transition-all duration-300 cursor-pointer group"
                                                >
                                                    <div
                                                        className="w-1 h-12 rounded-full flex-shrink-0 transition-all duration-300 group-hover:scale-y-110"
                                                        style={{ backgroundColor: getStatusColor(event.statut) }}
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2.5 flex-wrap">
                                                            <span className="text-base">{getTypeIcon(event.type)}</span>
                                                            <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                                {event.type || 'Entretien'}
                                                            </span>
                                                            <span className={`text-[8px] font-medium px-2.5 py-0.5 rounded-full flex-shrink-0 ${getStatusBg(event.statut)}`}>
                                                                {getStatusLabel(event.statut)}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                            <span className="flex items-center gap-1.5">
                                                                <FaClock className="w-3 h-3 text-gray-400" />
                                                                {new Date(event.dateHeure).toLocaleTimeString('fr-FR', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                                                    ({event.dureeMinutes} min)
                                                                </span>
                                                            </span>
                                                            {event.candidatNom && (
                                                                <span className="flex items-center gap-1.5">
                                                                    <FaUser className="w-3 h-3 text-gray-400" />
                                                                    {event.candidatNom}
                                                                </span>
                                                            )}
                                                            {event.lieu && (
                                                                <span className="flex items-center gap-1.5">
                                                                    <FaMapMarkerAlt className="w-3 h-3 text-gray-400" />
                                                                    {event.lieu}
                                                                </span>
                                                            )}
                                                            {event.lienVideo && (
                                                                <span className="flex items-center gap-1.5 text-blue-500 dark:text-blue-400">
                                                                    <FaVideo className="w-3 h-3" />
                                                                    Visio
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 transition-all duration-300 flex-shrink-0 transform group-hover:translate-x-1">
                                                        <FaArrowRight className="w-3.5 h-3.5" />
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ============================================================
                VUE LISTE
            ============================================================ */}
            {viewMode === 'list' && (
                <div className="p-5 max-h-[550px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    {filteredEntretiens.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-16"
                        >
                            <div className="text-6xl mb-4 opacity-30">📭</div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Aucun entretien trouvé
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                Essayez de modifier vos filtres de recherche
                            </p>
                        </motion.div>
                    ) : (
                        <div className="space-y-6">
                            {sortedDates.map((dateKey, dateIndex) => {
                                const events = groupedEvents[dateKey];
                                const date = new Date(dateKey);
                                const isTodayDate = new Date().toDateString() === dateKey;

                                return (
                                    <motion.div
                                        key={dateKey}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: dateIndex * 0.05 }}
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={`
                                                text-xs font-semibold px-3 py-1.5 rounded-xl
                                                ${isTodayDate ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25' : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300'}
                                            `}>
                                                {date.toLocaleDateString('fr-FR', {
                                                    weekday: 'long',
                                                    day: 'numeric',
                                                    month: 'long'
                                                })}
                                                {isTodayDate && (
                                                    <span className="ml-2 text-[10px] font-normal text-white/80">
                                                        ● Aujourd'hui
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                                                {events.length} événement{events.length > 1 ? 's' : ''}
                                            </span>
                                        </div>

                                        <div className="space-y-2 pl-2">
                                            {events.map((event, eventIndex) => (
                                                <motion.div
                                                    key={event.id}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: (dateIndex * 0.05) + (eventIndex * 0.02) }}
                                                    whileHover={{ scale: 1.005, x: 4 }}
                                                    onClick={() => handleEventClick(event)}
                                                    className="flex items-center gap-4 p-4 bg-gray-50/80 dark:bg-gray-800/50 rounded-xl border border-gray-200/80 dark:border-gray-700/80 hover:shadow-xl hover:border-blue-300/50 dark:hover:border-blue-700/50 transition-all duration-300 cursor-pointer group"
                                                >
                                                    <div
                                                        className="w-1 h-14 rounded-full flex-shrink-0 transition-all duration-300 group-hover:scale-y-110"
                                                        style={{ backgroundColor: getStatusColor(event.statut) }}
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2.5 flex-wrap">
                                                            <span className="text-lg">{getTypeIcon(event.type)}</span>
                                                            <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                                {event.type || 'Entretien'}
                                                            </span>
                                                            <span className={`text-[8px] font-medium px-2.5 py-0.5 rounded-full flex-shrink-0 ${getStatusBg(event.statut)}`}>
                                                                {getStatusLabel(event.statut)}
                                                            </span>
                                                            <span className="text-[8px] text-gray-400 dark:text-gray-500 bg-gray-200/80 dark:bg-gray-700/50 px-2 py-0.5 rounded-full flex-shrink-0">
                                                                {getTimeSlot(new Date(event.dateHeure))}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                                                            <span className="flex items-center gap-1.5">
                                                                <FaClock className="w-3 h-3 text-gray-400" />
                                                                {new Date(event.dateHeure).toLocaleTimeString('fr-FR', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                                                    ({event.dureeMinutes} min)
                                                                </span>
                                                            </span>
                                                            {event.candidatNom && (
                                                                <span className="flex items-center gap-1.5">
                                                                    <FaUser className="w-3 h-3 text-gray-400" />
                                                                    {event.candidatNom}
                                                                </span>
                                                            )}
                                                            {event.lieu && (
                                                                <span className="flex items-center gap-1.5">
                                                                    <FaMapMarkerAlt className="w-3 h-3 text-gray-400" />
                                                                    {event.lieu}
                                                                </span>
                                                            )}
                                                            {event.lienVideo && (
                                                                <span className="flex items-center gap-1.5 text-blue-500 dark:text-blue-400">
                                                                    <FaVideo className="w-3 h-3" />
                                                                    Visio
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 transition-all duration-300 flex-shrink-0 transform group-hover:translate-x-1">
                                                        <FaArrowRight className="w-3.5 h-3.5" />
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </motion.div>
    );
}