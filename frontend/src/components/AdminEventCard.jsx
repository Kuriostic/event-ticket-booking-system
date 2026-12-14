import { useState, useRef } from 'react';

import {
    CalendarDays,
    MapPin,
    Ticket,
    Pencil,
    Trash2,
    Plus,
    LoaderCircle
} from 'lucide-react';

import api, { getErrorMessage } from '../api/axios';

import {
    formatDate,
    formatPrice
} from '../utils/format';

export default function AdminEventCard({
    event,
    onEdit,
    onChanged
}) {
    const [showSeats, setShowSeats] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [seats, setSeats] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const submitting = useRef(false);

    const handleAddSeats = async e => {
        e.preventDefault();

        if (submitting.current) return;

        const quantity = Number(seats);

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 1000000
        ) {
            setError('Enter a valid number of seats.');
            return;
        }

        submitting.current = true;
        setLoading(true);
        setError('');

        try {
            await api.post(
                `/events/${event.id}/add-seats`,
                { seats: quantity }
            );

            setShowSeats(false);
            setSeats('');

            onChanged('Seats added successfully.');

        } catch (err) {
            setError(
                !err.response || err.response.status >= 500
                    ? 'Update could not be confirmed. Refresh before retrying.'
                    : getErrorMessage(err)
            );
        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (submitting.current) return;

        submitting.current = true;
        setLoading(true);
        setError('');

        try {
            await api.delete(`/events/${event.id}`);

            onChanged('Event deleted successfully.');

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            submitting.current = false;
            setLoading(false);
            setConfirmDelete(false);
        }
    };

    return (
        <article className="bg-[#111625] border border-slate-800 rounded-2xl p-6">

            <div className="flex flex-wrap justify-between items-start gap-3">

                <div className="min-w-0">

                    <p className="text-xs text-violet-400 break-all">
                        {event.eventCode}
                    </p>

                    <h3 className="text-xl font-bold mt-2 break-words">
                        {event.name}
                    </h3>

                </div>

                <span className="bg-violet-500/10 text-violet-300 rounded-full px-3 py-1.5 text-xs break-all">
                    {event.category}
                </span>

            </div>

            <div className="space-y-3 mt-5 text-sm text-slate-400">

                <p className="flex items-center gap-3">
                    <CalendarDays size={17} className="text-violet-400 shrink-0" />
                    {formatDate(event.date)}
                </p>

                <p className="flex items-center gap-3">
                    <MapPin size={17} className="text-violet-400 shrink-0" />
                    {event.venue}
                </p>

                <p className="flex items-center gap-3">
                    <Ticket size={17} className="text-violet-400 shrink-0" />
                    {event.availableSeats} seats available
                </p>

            </div>

            <div className="bg-[#080b14] rounded-xl p-4 mt-5 flex items-center justify-between gap-3">

                <span className="text-sm text-slate-400">
                    Ticket price
                </span>

                <span className="text-xl font-bold">
                    {formatPrice(event.price)}
                </span>

            </div>

            {error && (
                <div role="alert" className="bg-red-500/10 text-red-300 border border-red-500/30 rounded-xl p-3 mt-4 text-sm">
                    {error}
                </div>
            )}

            <div className="flex flex-wrap gap-2 mt-5">

                <button
                    disabled={loading}
                    onClick={() => onEdit(event)}
                    className="flex items-center gap-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg px-4 py-3 text-sm"
                >
                    <Pencil size={16} />
                    Edit
                </button>

                <button
                    disabled={loading}
                    onClick={() => {
                        setShowSeats(!showSeats);
                        setConfirmDelete(false);
                        setError('');
                    }}
                    className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg px-4 py-3 text-sm"
                >
                    <Plus size={16} />
                    Add seats
                </button>

                <button
                    disabled={loading}
                    onClick={() => {
                        setConfirmDelete(true);
                        setShowSeats(false);
                        setError('');
                    }}
                    className="flex items-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg px-4 py-3 text-sm"
                >
                    <Trash2 size={16} />
                    Delete
                </button>

            </div>

            {showSeats && (
                <form
                    onSubmit={handleAddSeats}
                    className="mt-5 border-t border-slate-800 pt-5"
                >

                    <label
                        htmlFor={`seats-${event.id}`}
                        className="block text-sm mb-3"
                    >
                        Number of additional seats
                    </label>

                    <div className="flex flex-wrap gap-3">

                        <input
                            id={`seats-${event.id}`}
                            type="number"
                            min="1"
                            max="1000000"
                            step="1"
                            required
                            disabled={loading}
                            value={seats}
                            onChange={e => setSeats(e.target.value)}
                            placeholder="e.g. 50"
                            className="flex-1 min-w-24 bg-[#080b14] border border-slate-700 rounded-xl px-4 py-3"
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-emerald-700 hover:bg-emerald-600 px-5 py-3 rounded-xl text-sm"
                        >
                            {loading
                                ? <LoaderCircle size={18} className="animate-spin" />
                                : 'Confirm'}
                        </button>

                    </div>

                </form>
            )}

            {confirmDelete && (
                <div className="mt-5 bg-red-500/5 border border-red-500/20 rounded-xl p-4">

                    <p className="text-red-300 text-sm">
                        Are you sure you want to delete this event?
                        Events with confirmed bookings cannot be deleted.
                    </p>

                    <div className="flex gap-3 mt-4">

                        <button
                            disabled={loading}
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-500 px-4 py-2.5 rounded-lg text-sm"
                        >
                            {loading ? 'Deleting...' : 'Confirm delete'}
                        </button>

                        <button
                            disabled={loading}
                            onClick={() => setConfirmDelete(false)}
                            className="border border-slate-700 px-4 py-2.5 rounded-lg text-sm"
                        >
                            Cancel
                        </button>

                    </div>

                </div>
            )}

        </article>
    );
}