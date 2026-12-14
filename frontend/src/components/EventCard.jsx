import {
    CalendarDays,
    MapPin,
    Ticket,
    Music2,
    Laptop,
    Trophy,
    Palette,
    GraduationCap,
    Calendar,
    ArrowUpRight
} from 'lucide-react';

import {
    formatPrice,
    formatDate,
    isPastEvent
} from '../utils/format';

const categoryStyles = {
    music: {
        icon: Music2,
        gradient: 'from-pink-950 via-purple-900 to-slate-950'
    },

    technology: {
        icon: Laptop,
        gradient: 'from-blue-950 via-indigo-900 to-slate-950'
    },

    sports: {
        icon: Trophy,
        gradient: 'from-emerald-950 via-teal-900 to-slate-950'
    },

    art: {
        icon: Palette,
        gradient: 'from-orange-950 via-rose-900 to-slate-950'
    },

    education: {
        icon: GraduationCap,
        gradient: 'from-indigo-950 via-violet-900 to-slate-950'
    }
};

export default function EventCard({ event, onBook }) {
    const style =
        categoryStyles[event.category.toLowerCase()] || {
            icon: Calendar,
            gradient: 'from-violet-950 via-slate-900 to-slate-950'
        };

    const CategoryIcon = style.icon;

    const soldOut = event.availableSeats === 0;
    const started = isPastEvent(event.date);

    return (
        <article className="group min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111625] hover:border-violet-500/50 hover:-translate-y-1 transition-all duration-300">

            <div className={`h-48 relative overflow-hidden bg-linear-to-br ${style.gradient} flex items-center justify-center`}>

                <div className="absolute w-48 h-48 rounded-full border border-white/10" />
                <div className="absolute w-64 h-64 rounded-full border border-white/5" />

                <CategoryIcon
                    size={80}
                    strokeWidth={1.2}
                    className="text-white/70 group-hover:scale-110 transition-transform duration-500"
                />

                <span className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium max-w-[65%] truncate">
                    {event.category}
                </span>

                <span className={`absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-semibold ${
                    soldOut
                        ? 'bg-red-500/20 text-red-300'
                        : started
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                    {soldOut ? 'Sold out' : started ? 'Started' : 'Available'}
                </span>

            </div>

            <div className="p-6">

                <p className="text-xs text-violet-400 tracking-wider mb-2 break-all">
                    {event.eventCode}
                </p>

                <h2 className="text-xl font-bold line-clamp-2 break-words min-h-14">
                    {event.name}
                </h2>

                <div className="space-y-3 mt-4 text-sm text-slate-400">

                    <div className="flex items-center gap-3">
                        <CalendarDays size={17} className="text-violet-400 shrink-0" />
                        {formatDate(event.date)}
                    </div>

                    <div className="flex items-center gap-3">
                        <MapPin size={17} className="text-violet-400 shrink-0" />
                        <span className="break-words min-w-0">
                            {event.venue}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <Ticket size={17} className="text-violet-400 shrink-0" />

                        <span className={
                            event.availableSeats <= 10
                                ? 'text-amber-400'
                                : ''
                        }>
                            {event.availableSeats} seats available
                        </span>
                    </div>

                </div>

                <div className="border-t border-slate-800 mt-6 pt-5 flex flex-wrap items-center justify-between gap-3">

                    <div>
                        <p className="text-xs text-slate-500">
                            Per ticket
                        </p>

                        <p className="text-2xl font-bold">
                            {formatPrice(event.price)}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={soldOut || started}
                        onClick={() => onBook(event)}
                        className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-xl px-5 py-3 text-sm font-semibold"
                    >
                        {soldOut
                            ? 'Sold out'
                            : started
                                ? 'Event started'
                                : 'Book now'}

                        {!soldOut && !started && (
                            <ArrowUpRight size={17} />
                        )}
                    </button>

                </div>

            </div>

        </article>
    );
}