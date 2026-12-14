import {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    Sparkles,
    CalendarDays,
    Ticket,
    SearchX,
    LoaderCircle,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    ArrowUpRight
} from 'lucide-react';

import { Link } from 'react-router-dom';

import api, {
    getErrorMessage
} from '../api/axios';

import { useAuth } from '../context/useAuth';

import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';

import EventFilters from '../components/EventFilters';

import { emptyFilters } from '../utils/eventFilters';

export default function Events() {
    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [filters, setFilters] = useState({ ...emptyFilters });
    const [appliedFilters, setAppliedFilters] = useState({});
    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterError, setFilterError] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadEvents = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await api.get(
                    '/events/search',
                    {
                        params: {
                            ...appliedFilters,
                            page,
                            limit: 9
                        },
                        signal: controller.signal
                    }
                );

                if (controller.signal.aborted) return;

                setEvents(response.data.events);
                setPagination(response.data.pagination);

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(getErrorMessage(err));
                setEvents([]);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadEvents();

        return () => controller.abort();

    }, [appliedFilters, page, refreshKey]);

    const handleSearch = () => {
        setFilterError('');

        if (
            filters.minPrice !== '' &&
            filters.maxPrice !== '' &&
            Number(filters.minPrice) > Number(filters.maxPrice)
        ) {
            setFilterError(
                'Minimum price cannot exceed maximum price.'
            );
            return;
        }

        if (
            filters.startDate &&
            filters.endDate &&
            filters.startDate > filters.endDate
        ) {
            setFilterError(
                'Start date cannot exceed end date.'
            );
            return;
        }

        const params = {};

        for (const [key, value] of Object.entries(filters)) {
            if (!value.trim()) continue;

            if (key === 'startDate') {
                params[key] = new Date(
                    `${value}T00:00:00`
                ).toISOString();

            } else if (key === 'endDate') {
                params[key] = new Date(
                    `${value}T23:59:59.999`
                ).toISOString();

            } else if (
                key === 'minPrice' ||
                key === 'maxPrice'
            ) {
                params[key] = Number(value).toFixed(2);

            } else {
                params[key] = value.trim();
            }
        }

        setPage(1);
        setAppliedFilters(params);
    };

    const handleReset = () => {
        setFilters({ ...emptyFilters });
        setAppliedFilters({});
        setFilterError('');
        setPage(1);
    };

    const refreshEvents = useCallback(() => {
        setRefreshKey(previous => previous + 1);
    }, []);

    return (
        <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">

            <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-linear-to-br from-[#21123e] via-[#15102c] to-[#111625] p-8 sm:p-12 mb-8">

                <div className="absolute w-80 h-80 bg-violet-600/20 rounded-full blur-[100px] -right-10 -top-20 pointer-events-none" />

                <Ticket
                    size={230}
                    strokeWidth={0.5}
                    className="absolute -right-10 bottom-0 text-violet-400/10 rotate-[-20deg] hidden md:block pointer-events-none"
                />

                <div className="relative">

                    <span className="inline-flex items-center gap-2 text-xs text-violet-300 bg-violet-500/15 border border-violet-500/20 px-4 py-2 rounded-full">
                        <Sparkles size={14} />
                        DISCOVER. BOOK. EXPERIENCE.
                    </span>

                    <p className="text-slate-400 mt-6 break-words">
                        Welcome, {user?.name}
                    </p>

                    <h1 className="text-4xl sm:text-6xl font-bold mt-3 leading-tight">
                        Your next experience
                        <span className="block text-violet-400">
                            starts here.
                        </span>
                    </h1>

                    <p className="text-slate-400 max-w-xl mt-5 leading-relaxed">
                        Explore exciting events, discover new experiences
                        and reserve your tickets in just a few clicks.
                    </p>

                    <Link
                        to="/bookings"
                        className="inline-flex items-center gap-2 mt-7 bg-violet-600 hover:bg-violet-500 px-6 py-3 rounded-xl font-semibold text-sm"
                    >
                        View My Bookings
                        <ArrowUpRight size={17} />
                    </Link>

                </div>

            </section>

            <EventFilters
                filters={filters}
                setFilters={setFilters}
                onSearch={handleSearch}
                onReset={handleReset}
                loading={loading}
            />

            {filterError && (
                <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl mt-4 text-sm">
                    {filterError}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 mt-10 mb-6">

                <div>

                    <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
                        <CalendarDays className="text-violet-400" />
                        Upcoming Events
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        {loading || error
                            ? 'Explore available experiences'
                            : `${pagination.total} events found`}
                    </p>

                </div>

                <button
                    type="button"
                    disabled={loading}
                    onClick={refreshEvents}
                    className="flex items-center gap-2 border border-slate-800 hover:bg-slate-800 px-4 py-3 rounded-xl text-sm text-slate-400"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {loading ? (

                <div role="status" className="flex flex-col items-center justify-center min-h-64 gap-4">

                    <LoaderCircle
                        size={36}
                        className="animate-spin text-violet-400"
                    />

                    <p className="text-slate-400">
                        Loading events...
                    </p>

                </div>

            ) : error ? (

                <div role="alert" className="border border-red-500/20 bg-red-500/5 rounded-2xl p-10 text-center">

                    <p className="text-red-300">
                        {error}
                    </p>

                    <button
                        onClick={refreshEvents}
                        className="mt-5 bg-violet-600 px-5 py-3 rounded-xl text-sm"
                    >
                        Try again
                    </button>

                </div>

            ) : events.length === 0 ? (

                <div className="border border-dashed border-slate-700 rounded-2xl py-20 px-5 text-center">

                    <SearchX
                        size={55}
                        strokeWidth={1.3}
                        className="mx-auto text-slate-600 mb-5"
                    />

                    <h3 className="text-xl font-semibold">
                        No events found
                    </h3>

                    <p className="text-slate-500 mt-3">
                        Try changing your filters or check back later.
                    </p>

                    <button
                        onClick={handleReset}
                        className="mt-6 bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl text-sm"
                    >
                        Clear filters
                    </button>

                </div>

            ) : (

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {events.map(event => (
                        <EventCard
                            key={event.id}
                            event={event}
                            onBook={setSelectedEvent}
                        />
                    ))}

                </div>

            )}

            {!loading && !error && pagination.totalPages > 1 && (

                <div className="flex justify-center items-center gap-5 mt-10">

                    <button
                        aria-label="Previous page"
                        disabled={page <= 1}
                        onClick={() => setPage(p => p - 1)}
                        className="p-3 rounded-xl bg-slate-800"
                    >
                        <ChevronLeft size={20} />
                    </button>

                    <span className="text-sm text-slate-400">
                        Page {page} of {pagination.totalPages}
                    </span>

                    <button
                        aria-label="Next page"
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="p-3 rounded-xl bg-slate-800"
                    >
                        <ChevronRight size={20} />
                    </button>

                </div>

            )}

            {selectedEvent && (
                <BookingModal
                    key={selectedEvent.id}
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onBooked={refreshEvents}
                />
            )}

        </main>
    );
}