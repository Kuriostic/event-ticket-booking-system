import {
    Ticket,
    CalendarDays,
    MapPin,
    Clock,
    CheckCircle2,
    XCircle,
    Hash
} from 'lucide-react';

import {
    formatPrice,
    formatDate,
    isPastEvent
} from '../utils/format';

export default function BookingCard({
    booking,
    onCancel
}) {
    const cancelled = booking.status === 'cancelled';
    const started = isPastEvent(booking.event.date);

    const canCancel = !cancelled && !started;

    return (
        <article className="bg-[#111625] border border-slate-800 rounded-2xl overflow-hidden">

            <div className="p-6 sm:p-8">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex items-start gap-4 min-w-0">

                        <div className="w-14 h-14 shrink-0 bg-violet-500/15 text-violet-400 rounded-xl flex items-center justify-center">
                            <Ticket size={28} />
                        </div>

                        <div className="min-w-0">

                            <p className="text-xs text-violet-400 mb-2">
                                {booking.event.category}
                            </p>

                            <h2 className="text-xl sm:text-2xl font-bold break-words">
                                {booking.event.name}
                            </h2>

                            <p className="text-xs text-slate-500 mt-2 break-all">
                                {booking.event.eventCode}
                            </p>

                        </div>

                    </div>

                    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                        cancelled
                            ? 'bg-red-500/10 text-red-400'
                            : 'bg-emerald-500/10 text-emerald-400'
                    }`}>

                        {cancelled
                            ? <XCircle size={15} />
                            : <CheckCircle2 size={15} />}

                        {cancelled ? 'Cancelled' : 'Confirmed'}

                    </span>

                </div>

                <div className="grid sm:grid-cols-2 gap-5 mt-7 text-sm">

                    <div className="flex gap-3 items-start">

                        <CalendarDays
                            size={19}
                            className="text-violet-400 shrink-0"
                        />

                        <div>
                            <p className="text-slate-500 text-xs mb-1">
                                Event date
                            </p>

                            <p>
                                {formatDate(booking.event.date)}
                            </p>
                        </div>

                    </div>

                    <div className="flex gap-3 items-start">

                        <MapPin
                            size={19}
                            className="text-violet-400 shrink-0"
                        />

                        <div className="min-w-0">
                            <p className="text-slate-500 text-xs mb-1">
                                Venue
                            </p>

                            <p className="break-words">
                                {booking.event.venue}
                            </p>
                        </div>

                    </div>

                    <div className="flex gap-3 items-start">

                        <Ticket
                            size={19}
                            className="text-violet-400 shrink-0"
                        />

                        <div>
                            <p className="text-slate-500 text-xs mb-1">
                                Tickets reserved
                            </p>

                            <p>
                                {booking.tickets} ticket(s)
                            </p>
                        </div>

                    </div>

                    <div className="flex gap-3 items-start">

                        <Clock
                            size={19}
                            className="text-violet-400 shrink-0"
                        />

                        <div>
                            <p className="text-slate-500 text-xs mb-1">
                                Booked on
                            </p>

                            <p>
                                {formatDate(booking.bookedAt)}
                            </p>
                        </div>

                    </div>

                </div>

                <div className="bg-[#080b14] rounded-xl p-5 mt-7">

                    <div className="flex justify-between gap-3 text-sm">

                        <span className="text-slate-400">
                            Price per ticket
                        </span>

                        <span>
                            {formatPrice(booking.ticketPrice)}
                        </span>

                    </div>

                    <div className="flex justify-between gap-3 mt-3">

                        <span className="text-slate-400">
                            Total booking amount
                        </span>

                        <span className="font-bold text-xl text-violet-400 break-all">
                            {formatPrice(booking.totalPrice)}
                        </span>

                    </div>

                </div>

                {cancelled && booking.cancelledAt && (
                    <p className="text-sm text-red-400 mt-5">
                        Cancelled on {formatDate(booking.cancelledAt)}
                    </p>
                )}

                {!cancelled && started && (
                    <p className="text-sm text-amber-400 mt-5">
                        This event has already started.
                        Cancellation is unavailable.
                    </p>
                )}

            </div>

            <div className="border-t border-dashed border-slate-700 px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">

                    <Hash size={16} className="shrink-0" />

                    <span className="break-all">
                        Booking ID: {booking.id}
                    </span>

                </div>

                <button
                    type="button"
                    disabled={!canCancel}
                    onClick={() => onCancel(booking)}
                    className="border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                    {cancelled
                        ? 'Already cancelled'
                        : started
                            ? 'Cancellation unavailable'
                            : 'Cancel booking'}
                </button>

            </div>

        </article>
    );
}