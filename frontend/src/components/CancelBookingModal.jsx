import {
    useState,
    useRef,
    useEffect
} from 'react';

import {
    AlertTriangle,
    LoaderCircle,
    X
} from 'lucide-react';

import api, {
    getErrorMessage
} from '../api/axios';

export default function CancelBookingModal({
    booking,
    onClose,
    onCancelled
}) {
    const dialogRef = useRef(null);
    const submitting = useRef(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [uncertain, setUncertain] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow =
                previousOverflow;

            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    const handleCancellation = async () => {
        if (submitting.current || uncertain) return;

        submitting.current = true;
        setLoading(true);
        setError('');

        try {
            const response = await api.post(
                `/bookings/${booking.id}/cancel`,
                {}
            );

            onCancelled(response.data.booking);

        } catch (err) {
            if (
                !err.response ||
                err.response.status >= 500
            ) {
                setUncertain(true);

                setError(
                    'Cancellation status could not be confirmed. Refresh your bookings before trying again.'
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
            aria-labelledby="cancel-title"
            onCancel={e => {
                e.preventDefault();

                if (!submitting.current) {
                    onClose();
                }
            }}
            className="fixed m-auto w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#111625] border border-slate-700 text-white p-7 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        >

            <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close cancellation dialog"
                className="absolute top-4 right-4 text-slate-400 p-2"
            >
                <X size={22} />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mb-6">
                <AlertTriangle size={32} />
            </div>

            <h2 id="cancel-title" className="text-2xl font-bold">
                Cancel your booking?
            </h2>

            <p className="text-slate-400 mt-4 leading-relaxed">
                You are about to cancel your reservation for
                {' '}
                <strong className="text-white break-words">
                    {booking.event.name}
                </strong>.
            </p>

            <div className="bg-[#080b14] rounded-xl p-4 mt-5 text-sm">

                <p className="text-slate-400">
                    Tickets to be cancelled
                </p>

                <p className="text-2xl font-bold mt-2">
                    {booking.tickets}
                </p>

            </div>

            <p className="text-sm text-amber-400 mt-5">
                This action cannot be undone.
                Your reserved seats will become available again.
            </p>

            {error && (
                <div
                    role="alert"
                    className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl text-sm mt-5"
                >
                    {error}
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-7">

                <button
                    type="button"
                    disabled={loading}
                    onClick={onClose}
                    className="flex-1 border border-slate-700 hover:bg-slate-800 rounded-xl py-3.5 text-sm font-semibold"
                >
                    {uncertain ? 'Close' : 'Keep booking'}
                </button>

                {!uncertain && (
                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleCancellation}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 rounded-xl py-3.5 text-sm font-semibold"
                    >

                        {loading ? (
                            <>
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                                Cancelling...
                            </>
                        ) : (
                            'Confirm cancellation'
                        )}

                    </button>
                )}

            </div>

        </dialog>
    );
}