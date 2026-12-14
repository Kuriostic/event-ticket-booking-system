import {
    useState,
    useEffect,
    createElement
} from 'react';

import {
    Ticket,
    CalendarCheck,
    CheckCircle2,
    XCircle,
    LoaderCircle,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    ArrowUpRight
} from 'lucide-react';

import { Link } from 'react-router-dom';

import api, {
    getErrorMessage
} from '../api/axios';

import BookingCard from '../components/BookingCard';

import CancelBookingModal from '../components/CancelBookingModal';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);

    const [filter, setFilter] = useState('all');

    const [page, setPage] = useState(1);

    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [success, setSuccess] = useState('');

    const [selectedBooking, setSelectedBooking] =
        useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadBookings = async () => {
            setLoading(true);
            setError('');

            try {
                const response = await api.get(
                    '/bookings/me',
                    {
                        params: {
                            page,
                            limit: 10
                        },
                        signal: controller.signal
                    }
                );

                if (controller.signal.aborted) return;

                setBookings(response.data.bookings);

                setPagination(response.data.pagination);

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(getErrorMessage(err));
                setBookings([]);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadBookings();

        return () => controller.abort();

    }, [page, refreshKey]);

    const confirmedCount = bookings.filter(
        booking => booking.status === 'confirmed'
    ).length;

    const cancelledCount = bookings.filter(
        booking => booking.status === 'cancelled'
    ).length;

    const filteredBookings = bookings.filter(
        booking =>
            filter === 'all' ||
            booking.status === filter
    );

    const refreshBookings = () => {
        setRefreshKey(previous => previous + 1);
    };

    const handleCancelled = (updatedBooking) => {
        setBookings(previous =>
            previous.map(booking =>
                booking.id === updatedBooking.id
                    ? updatedBooking
                    : booking
            )
        );

        setSelectedBooking(null);

        setSuccess(
            'Booking cancelled successfully. Your reserved seats have been released.'
        );

        refreshBookings();
    };

    const stats = [
        {
            label: 'Total bookings',
            value: pagination.total,
            icon: Ticket,
            style: 'text-violet-400 bg-violet-500/10'
        },
        {
            label: 'Confirmed on this page',
            value: confirmedCount,
            icon: CheckCircle2,
            style: 'text-emerald-400 bg-emerald-500/10'
        },
        {
            label: 'Cancelled on this page',
            value: cancelledCount,
            icon: XCircle,
            style: 'text-red-400 bg-red-500/10'
        }
    ];

    return (
        <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

            <section className="flex flex-wrap justify-between items-center gap-5 mb-9">

                <div>

                    <p className="text-violet-400 text-sm font-medium mb-3">
                        YOUR RESERVATIONS
                    </p>

                    <h1 className="text-4xl sm:text-5xl font-bold">
                        My Bookings
                    </h1>

                    <p className="text-slate-400 mt-4">
                        View and manage all your ticket reservations.
                    </p>

                </div>

                <Link
                    to="/events"
                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-6 py-3.5 rounded-xl font-semibold text-sm"
                >
                    Explore events
                    <ArrowUpRight size={18} />
                </Link>

            </section>

            <div className="grid sm:grid-cols-3 gap-5 mb-9">

                {stats.map(({
                    label,
                    value,
                    icon: Icon,
                    style
                }) => (

                    <div
                        key={label}
                        className="bg-[#111625] border border-slate-800 rounded-2xl p-6 flex items-center gap-4"
                    >

                        <div className={`w-14 h-14 shrink-0 rounded-xl flex items-center justify-center ${style}`}>
                            {createElement(Icon, { size: 26 })}
                        </div>

                        <div>

                            <p className="text-slate-400 text-sm">
                                {label}
                            </p>

                            <p className="text-3xl font-bold mt-2">
                                {loading || error ? '—' : value}
                            </p>

                        </div>

                    </div>

                ))}

            </div>

            {success && (
                <div
                    role="status"
                    className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl mb-6 text-sm"
                >

                    <CheckCircle2
                        size={21}
                        className="shrink-0"
                    />

                    {success}

                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        className="ml-auto text-xs underline"
                    >
                        Dismiss
                    </button>

                </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div className="flex flex-wrap gap-2">

                    {[
                        { value: 'all', label: 'All bookings' },
                        { value: 'confirmed', label: 'Confirmed' },
                        { value: 'cancelled', label: 'Cancelled' }
                    ].map(item => (

                        <button
                            key={item.value}
                            type="button"
                            aria-pressed={filter === item.value}
                            onClick={() => setFilter(item.value)}
                            className={`px-5 py-3 rounded-xl text-sm font-medium ${
                                filter === item.value
                                    ? 'bg-violet-600 text-white'
                                    : 'bg-[#111625] text-slate-400 border border-slate-800 hover:bg-slate-800'
                            }`}
                        >
                            {item.label}
                        </button>

                    ))}

                </div>

                <button
                    type="button"
                    disabled={loading}
                    onClick={refreshBookings}
                    className="flex items-center gap-2 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {pagination.totalPages > 1 && (
                <p className="text-xs text-slate-500 mb-5">
                    Status filters apply to bookings on the current page.
                </p>
            )}

            {loading ? (

                <div
                    role="status"
                    className="min-h-64 flex flex-col items-center justify-center gap-4"
                >

                    <LoaderCircle
                        size={36}
                        className="animate-spin text-violet-400"
                    />

                    <p className="text-slate-400">
                        Loading your bookings...
                    </p>

                </div>

            ) : error ? (

                <div
                    role="alert"
                    className="bg-red-500/5 border border-red-500/20 rounded-2xl p-10 text-center"
                >

                    <p className="text-red-300">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={refreshBookings}
                        className="bg-violet-600 px-5 py-3 rounded-xl mt-5 text-sm"
                    >
                        Try again
                    </button>

                </div>

            ) : filteredBookings.length === 0 ? (

                <div className="border border-dashed border-slate-700 rounded-2xl py-20 px-5 text-center">

                    <CalendarCheck
                        size={60}
                        strokeWidth={1.3}
                        className="mx-auto text-slate-600 mb-5"
                    />

                    <h2 className="text-2xl font-bold">
                        No bookings found
                    </h2>

                    <p className="text-slate-500 mt-3">
                        {filter === 'all'
                            ? 'Your ticket reservations will appear here.'
                            : `No ${filter} bookings on this page.`}
                    </p>

                    <Link
                        to="/events"
                        className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-xl px-6 py-3 mt-6 text-sm font-semibold"
                    >
                        Discover events
                        <ArrowUpRight size={17} />
                    </Link>

                </div>

            ) : (

                <div className="grid lg:grid-cols-2 gap-6">

                    {filteredBookings.map(booking => (

                        <BookingCard
                            key={booking.id}
                            booking={booking}
                            onCancel={setSelectedBooking}
                        />

                    ))}

                </div>

            )}

            {!loading && !error && pagination.totalPages > 1 && (

                <div className="flex items-center justify-center gap-5 mt-10">

                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={page <= 1}
                        onClick={() => setPage(p => p - 1)}
                        className="p-3 bg-slate-800 rounded-xl"
                    >
                        <ChevronLeft size={20} />
                    </button>

                    <span className="text-sm text-slate-400">
                        Page {page} of {pagination.totalPages}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="p-3 bg-slate-800 rounded-xl"
                    >
                        <ChevronRight size={20} />
                    </button>

                </div>

            )}

            {selectedBooking && (

                <CancelBookingModal
                    key={selectedBooking.id}
                    booking={selectedBooking}
                    onClose={() => {
                        setSelectedBooking(null);
                        refreshBookings();
                    }}
                    onCancelled={handleCancelled}
                />

            )}

        </main>
    );
}