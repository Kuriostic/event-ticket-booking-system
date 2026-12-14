import {
    useState,
    useRef,
    useEffect
} from 'react';

import {
    X,
    Ticket,
    Plus,
    Minus,
    CalendarDays,
    MapPin,
    ShieldCheck,
    LoaderCircle,
    CheckCircle2
} from 'lucide-react';

import { Link } from 'react-router-dom';

import api, {
    getErrorMessage
} from '../api/axios';

import {
    formatPrice,
    formatDate,
    isPastEvent
} from '../utils/format';

export default function BookingModal({
    event,
    onClose,
    onBooked
}) {
    const dialogRef = useRef(null);
    const submitting = useRef(false);

    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [booking, setBooking] = useState(null);
    const [uncertain, setUncertain] = useState(false);

    const totalPrice =
        Math.round(event.price * 100) * tickets / 100;

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;

            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    const handleBooking = async () => {
        if (submitting.current || uncertain || booking) return;

        if (
            !Number.isInteger(tickets) ||
            tickets < 1 ||
            tickets > event.availableSeats ||
            isPastEvent(event.date)
        ) {
            setError('Invalid ticket quantity or event availability.');
            return;
        }

        submitting.current = true;
        setLoading(true);
        setError('');

        try {
            const response = await api.post(
                `/events/${event.id}/book`,
                { tickets }
            );

            setBooking(response.data.booking);
            onBooked();

        } catch (err) {
            if (!err.response || err.response.status >= 500) {
                setUncertain(true);

                setError(
                    'Booking status could not be confirmed. Check My Bookings before trying again.'
                );
            } else {
                setError(getErrorMessage(err));
            }
        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="booking-title"
            onCancel={e => {
                e.preventDefault();

                if (!submitting.current) {
                    onClose();
                }
            }}
            className="fixed m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#111625] text-slate-100 border border-slate-700 p-6 sm:p-8 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        >

            <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close booking"
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-lg"
            >
                <X size={22} />
            </button>

            {booking ? (

                <div className="text-center py-5">

                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={44} />
                    </div>

                    <h2 id="booking-title" className="text-3xl font-bold">
                        Booking confirmed!
                    </h2>

                    <p className="text-slate-400 mt-3">
                        Your tickets have been reserved successfully.
                    </p>

                    <div className="bg-[#080b14] rounded-xl p-5 mt-6 text-left space-y-3">

                        <p className="font-semibold break-words">
                            {booking.event.name}
                        </p>

                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Tickets</span>
                            <span>{booking.tickets}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Total booking amount</span>
                            <span>{formatPrice(booking.totalPrice)}</span>
                        </div>

                        <p className="text-xs text-slate-500 break-all">
                            Booking ID: {booking.id}
                        </p>

                    </div>

                    <Link
                        to="/bookings"
                        onClick={onClose}
                        className="block bg-violet-600 hover:bg-violet-500 rounded-xl py-3.5 mt-6 font-semibold"
                    >
                        View My Bookings
                    </Link>

                </div>

            ) : (

                <>

                    <div className="bg-violet-500/15 text-violet-400 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
                        <Ticket size={26} />
                    </div>

                    <h2 id="booking-title" className="text-2xl font-bold">
                        Reserve your tickets
                    </h2>

                    <h3 className="text-lg font-semibold mt-5 break-words">
                        {event.name}
                    </h3>

                    <div className="space-y-3 text-sm text-slate-400 mt-3">

                        <p className="flex gap-3 items-center">
                            <CalendarDays size={17} className="shrink-0" />
                            {formatDate(event.date)}
                        </p>

                        <p className="flex gap-3 items-center">
                            <MapPin size={17} className="shrink-0" />
                            {event.venue}
                        </p>

                    </div>

                    <div className="border-y border-slate-800 py-6 my-6">

                        <div className="flex items-center justify-between gap-3">

                            <div>
                                <p className="font-semibold">
                                    Ticket quantity
                                </p>

                                <p className="text-xs text-slate-500 mt-1">
                                    {event.availableSeats} seats available
                                </p>
                            </div>

                            <div className="flex items-center gap-4">

                                <button
                                    type="button"
                                    aria-label="Decrease ticket quantity"
                                    disabled={tickets <= 1 || loading || uncertain}
                                    onClick={() => setTickets(n => Math.max(1, n - 1))}
                                    className="p-3 bg-slate-800 rounded-xl"
                                >
                                    <Minus size={17} />
                                </button>

                                <span className="font-bold text-xl" aria-live="polite">
                                    {tickets}
                                </span>

                                <button
                                    type="button"
                                    aria-label="Increase ticket quantity"
                                    disabled={tickets >= event.availableSeats || loading || uncertain}
                                    onClick={() => setTickets(n => Math.min(event.availableSeats, n + 1))}
                                    className="p-3 bg-slate-800 rounded-xl"
                                >
                                    <Plus size={17} />
                                </button>

                            </div>

                        </div>

                    </div>

                    <div className="flex justify-between items-center gap-3">

                        <div>
                            <p className="text-sm text-slate-400">
                                Estimated total
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                {formatPrice(event.price)} × {tickets} tickets
                            </p>
                        </div>

                        <p className="text-3xl font-bold text-violet-400 break-all">
                            {formatPrice(totalPrice)}
                        </p>

                    </div>

                    {error && (
                        <div role="alert" className="mt-5 bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {uncertain ? (

                        <Link
                            to="/bookings"
                            onClick={onClose}
                            className="block text-center bg-violet-600 rounded-xl py-4 mt-6 font-semibold"
                        >
                            Check My Bookings
                        </Link>

                    ) : (

                        <button
                            type="button"
                            disabled={loading || event.availableSeats < 1 || isPastEvent(event.date)}
                            onClick={handleBooking}
                            className="w-full flex items-center justify-center gap-3 bg-violet-600 hover:bg-violet-500 py-4 rounded-xl mt-6 font-semibold"
                        >
                            {loading ? (
                                <>
                                    <LoaderCircle size={20} className="animate-spin" />
                                    Reserving tickets...
                                </>
                            ) : (
                                <>
                                    <Ticket size={19} />
                                    Confirm booking
                                </>
                            )}
                        </button>

                    )}

                    <p className="flex items-center justify-center gap-2 text-xs text-slate-500 mt-4">
                        <ShieldCheck size={15} />
                        Secure ticket reservation
                    </p>

                </>

            )}

        </dialog>
    );
}