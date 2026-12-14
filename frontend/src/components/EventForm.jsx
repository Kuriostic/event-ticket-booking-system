import { useState, useRef } from 'react';
import { Save, X, LoaderCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';

function localDateTime(date) {
    if (!date) return '';

    const value = new Date(date);

    return new Date(
        value.getTime() -
        value.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);
}

export default function EventForm({
    event,
    onClose,
    onSaved
}) {
    const editing = Boolean(event);
    const submitting = useRef(false);

    const [form, setForm] = useState({
        eventCode: event?.eventCode || '',
        name: event?.name || '',
        venue: event?.venue || '',
        category: event?.category || '',
        date: localDateTime(event?.date),
        price: event?.price ?? '',
        availableSeats: event?.availableSeats ?? ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = e => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (submitting.current) return;

        setError('');

        const payload = {
            eventCode: form.eventCode.trim().toUpperCase(),
            name: form.name.trim(),
            venue: form.venue.trim(),
            category: form.category.trim(),
            date: new Date(form.date).toISOString(),
            price: Number(form.price)
        };

        if (new Date(payload.date).getTime() <= Date.now()) {
            setError('Event date must be in the future.');
            return;
        }

        if (!editing) {
            payload.availableSeats =
                Number(form.availableSeats);
        }

        // Send only changed fields when editing.
        if (editing) {
            for (const key of Object.keys(payload)) {
                const original = key === 'date'
                    ? new Date(event.date).toISOString()
                    : event[key];

                if (
                    payload[key] === original ||
                    (
                        key === 'date' &&
                        form.date === localDateTime(event.date)
                    )
                ) {
                    delete payload[key];
                }
            }

            if (Object.keys(payload).length === 0) {
                setError('No changes to save.');
                return;
            }
        }

        submitting.current = true;
        setLoading(true);

        try {
            if (editing) {
                await api.put(`/events/${event.id}`, payload);
            } else {
                await api.post('/events', payload);
            }

            onSaved(
                editing
                    ? 'Event updated successfully.'
                    : 'Event created successfully.'
            );

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    const inputClass =
        'w-full bg-[#080b14] border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-violet-500';

    const fields = [
        {
            name: 'eventCode',
            label: 'Unique event code',
            placeholder: 'EVT-001',
            minLength: 2,
            maxLength: 50,
            pattern: '[A-Za-z0-9_\\-]+'
        },
        {
            name: 'name',
            label: 'Event name',
            placeholder: 'Technology Summit',
            minLength: 2,
            maxLength: 150
        },
        {
            name: 'venue',
            label: 'Venue',
            placeholder: 'New Delhi',
            minLength: 2,
            maxLength: 200
        },
        {
            name: 'category',
            label: 'Category',
            placeholder: 'Technology',
            minLength: 2,
            maxLength: 100
        }
    ];

    return (
        <section className="bg-[#111625] border border-violet-500/30 rounded-2xl p-6 sm:p-8 mb-8">

            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                    {editing ? 'Edit event' : 'Create new event'}
                </h2>

                <button
                    type="button"
                    disabled={loading}
                    onClick={onClose}
                    aria-label="Close form"
                    className="p-2 text-slate-400"
                >
                    <X size={23} />
                </button>
            </div>

            {error && (
                <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl mb-5">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <div className="grid sm:grid-cols-2 gap-5">

                    {fields.map(field => (
                        <div key={field.name}>

                            <label
                                htmlFor={`event-${field.name}`}
                                className="block text-sm text-slate-400 mb-2"
                            >
                                {field.label}
                            </label>

                            <input
                                id={`event-${field.name}`}
                                name={field.name}
                                placeholder={field.placeholder}
                                minLength={field.minLength}
                                maxLength={field.maxLength}
                                pattern={field.pattern}
                                required
                                value={form[field.name]}
                                onChange={handleChange}
                                className={inputClass}
                            />

                        </div>
                    ))}

                    <div>
                        <label htmlFor="event-date" className="block text-sm text-slate-400 mb-2">
                            Event date and time
                        </label>

                        <input
                            id="event-date"
                            name="date"
                            type="datetime-local"
                            required
                            value={form.date}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="event-price" className="block text-sm text-slate-400 mb-2">
                            Ticket price (₹)
                        </label>

                        <input
                            id="event-price"
                            name="price"
                            type="number"
                            min="0"
                            max="1000000"
                            step="0.01"
                            required
                            value={form.price}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                    {!editing && (
                        <div>
                            <label htmlFor="event-seats" className="block text-sm text-slate-400 mb-2">
                                Available seats
                            </label>

                            <input
                                id="event-seats"
                                name="availableSeats"
                                type="number"
                                min="0"
                                max="1000000"
                                step="1"
                                required
                                value={form.availableSeats}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>
                    )}

                </div>

                {editing && (
                    <p className="text-sm text-slate-400 mt-5">
                        Seat inventory is managed separately.
                        Events with confirmed bookings have
                        restrictions on editing certain details.
                    </p>
                )}

                <div className="flex flex-wrap gap-3 mt-7">

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-6 py-3 rounded-xl font-semibold"
                    >
                        {loading
                            ? <LoaderCircle size={19} className="animate-spin" />
                            : <Save size={19} />}

                        {loading
                            ? 'Saving...'
                            : editing
                                ? 'Save changes'
                                : 'Create event'}
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onClose}
                        className="border border-slate-700 px-6 py-3 rounded-xl"
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </section>
    );
}