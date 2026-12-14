import {
    useState,
    useEffect,
    createElement
} from 'react';

import {
    LayoutDashboard,
    CalendarDays,
    Ticket,
    ShieldCheck,
    Plus,
    RefreshCw,
    LoaderCircle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

import api, { getErrorMessage } from '../api/axios';

import { useAuth } from '../context/useAuth';

import EventForm from '../components/EventForm';
import AdminEventCard from '../components/AdminEventCard';

export default function AdminDashboard() {
    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadEvents = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await api.get('/events', {
                    params: {
                        page,
                        limit: 12
                    },
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                const data = response.data;

                if (
                    data.pagination.totalPages > 0 &&
                    page > data.pagination.totalPages
                ) {
                    setPage(data.pagination.totalPages);
                    return;
                }

                setEvents(data.events);
                setPagination(data.pagination);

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

    }, [page, refreshKey]);

    const refresh = () => {
        setRefreshKey(previous => previous + 1);
    };

    const handleChanged = message => {
        setSuccess(message);
        refresh();
    };

    const handleSaved = message => {
        setShowForm(false);
        setEditingEvent(null);
        handleChanged(message);
    };

    const handleEdit = event => {
        setEditingEvent(event);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const handleCreate = () => {
        setEditingEvent(null);
        setShowForm(true);
    };

    const availableSeats = events.reduce(
        (total, event) => total + event.availableSeats,
        0
    );

    const soldOutEvents = events.filter(
        event => event.availableSeats === 0
    ).length;

    const stats = [
        {
            label: 'Total upcoming events',
            value: pagination.total,
            icon: CalendarDays,
            color: 'text-violet-400 bg-violet-500/10'
        },
        {
            label: 'Available seats on this page',
            value: availableSeats,
            icon: Ticket,
            color: 'text-emerald-400 bg-emerald-500/10'
        },
        {
            label: 'Sold out on this page',
            value: soldOutEvents,
            icon: LayoutDashboard,
            color: 'text-amber-400 bg-amber-500/10'
        }
    ];

    return (
        <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

            <section className="rounded-3xl border border-violet-500/20 bg-linear-to-br from-[#21123e] to-[#111625] p-8 sm:p-10 mb-8">

                <span className="inline-flex items-center gap-2 bg-violet-500/15 text-violet-300 rounded-full px-4 py-2 text-xs">
                    <ShieldCheck size={15} />
                    ADMIN CONTROL CENTER
                </span>

                <div className="flex flex-wrap items-end justify-between gap-5 mt-6">

                    <div>

                        <h1 className="text-4xl sm:text-5xl font-bold">
                            Admin Dashboard
                        </h1>

                        <p className="text-slate-400 mt-4">
                            Welcome, {user?.name}.
                            Manage your events and ticket inventory.
                        </p>

                    </div>

                    <button
                        disabled={showForm}
                        onClick={handleCreate}
                        className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-6 py-3.5 rounded-xl font-semibold"
                    >
                        <Plus size={20} />
                        Create event
                    </button>

                </div>

            </section>

            {success && (
                <div role="status" className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl p-4 mb-6">

                    <CheckCircle2 size={21} />

                    {success}

                    <button
                        onClick={() => setSuccess('')}
                        className="ml-auto text-sm underline"
                    >
                        Dismiss
                    </button>

                </div>
            )}

            {showForm && (
                <EventForm
                    key={editingEvent?.id || 'new-event'}
                    event={editingEvent}
                    onSaved={handleSaved}
                    onClose={() => {
                        setShowForm(false);
                        setEditingEvent(null);
                    }}
                />
            )}

            <div className="grid sm:grid-cols-3 gap-5 mb-10">

                {stats.map(({
                    label,
                    value,
                    icon: Icon,
                    color
                }) => (

                    <div
                        key={label}
                        className="bg-[#111625] border border-slate-800 rounded-2xl p-6 flex items-center gap-4"
                    >

                        <div className={`w-14 h-14 shrink-0 rounded-xl flex items-center justify-center ${color}`}>
                            {createElement(Icon, { size: 26 })}
                        </div>

                        <div>

                            <p className="text-sm text-slate-400">
                                {label}
                            </p>

                            <p className="text-3xl font-bold mt-2">
                                {loading || error ? '—' : value}
                            </p>

                        </div>

                    </div>

                ))}

            </div>

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>
                    <h2 className="text-2xl font-bold">
                        Manage Events
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        Create, update and manage upcoming events.
                    </p>
                </div>

                <button
                    disabled={loading}
                    onClick={refresh}
                    className="flex items-center gap-2 border border-slate-700 rounded-xl px-4 py-3 text-sm"
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {loading ? (

                <div role="status" className="min-h-64 flex flex-col items-center justify-center gap-4">

                    <LoaderCircle size={36} className="animate-spin text-violet-400" />

                    <p className="text-slate-400">
                        Loading events...
                    </p>

                </div>

            ) : error ? (

                <div role="alert" className="bg-red-500/5 border border-red-500/20 rounded-xl p-8 text-center">

                    <p className="text-red-300">{error}</p>

                    <button
                        onClick={refresh}
                        className="bg-violet-600 px-5 py-3 rounded-xl mt-5"
                    >
                        Try again
                    </button>

                </div>

            ) : events.length === 0 ? (

                <div className="border border-dashed border-slate-700 rounded-2xl py-20 px-5 text-center">

                    <CalendarDays size={55} className="mx-auto text-slate-600 mb-5" />

                    <h3 className="text-xl font-bold">
                        No upcoming events
                    </h3>

                    <p className="text-slate-400 mt-3">
                        Create your first event to get started.
                    </p>

                    <button
                        disabled={showForm}
                        onClick={handleCreate}
                        className="bg-violet-600 px-6 py-3 rounded-xl mt-6"
                    >
                        Create first event
                    </button>

                </div>

            ) : (

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

                    {events.map(event => (

                        <AdminEventCard
                            key={event.id}
                            event={event}
                            onEdit={handleEdit}
                            onChanged={handleChanged}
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
                        className="bg-slate-800 p-3 rounded-xl"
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
                        className="bg-slate-800 p-3 rounded-xl"
                    >
                        <ChevronRight size={20} />
                    </button>

                </div>

            )}

        </main>
    );
}