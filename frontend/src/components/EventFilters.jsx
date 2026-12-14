import {
    Search,
    SlidersHorizontal,
    RotateCcw
} from 'lucide-react';

export const emptyFilters = {
    name: '',
    venue: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    startDate: '',
    endDate: ''
};

export default function EventFilters({
    filters,
    setFilters,
    onSearch,
    onReset,
    loading
}) {
    const handleChange = (e) => {
        setFilters(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const inputClass =
        'w-full min-w-0 bg-[#080b14] border border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500';

    return (
        <form
            onSubmit={e => {
                e.preventDefault();
                onSearch();
            }}
            className="bg-[#111625] border border-slate-800 rounded-2xl p-5 sm:p-6"
        >

            <div className="flex items-center gap-3 mb-5">

                <SlidersHorizontal
                    size={20}
                    className="text-violet-400"
                />

                <h2 className="font-semibold text-lg">
                    Find your next event
                </h2>

            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                <div>
                    <label htmlFor="filter-name" className="block text-xs text-slate-400 mb-2">
                        Event name
                    </label>

                    <input
                        id="filter-name"
                        name="name"
                        placeholder="Search events..."
                        maxLength={150}
                        value={filters.name}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="filter-venue" className="block text-xs text-slate-400 mb-2">
                        Venue
                    </label>

                    <input
                        id="filter-venue"
                        name="venue"
                        placeholder="Search by location"
                        maxLength={200}
                        value={filters.venue}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="filter-category" className="block text-xs text-slate-400 mb-2">
                        Category
                    </label>

                    <input
                        id="filter-category"
                        name="category"
                        placeholder="e.g. Technology"
                        maxLength={100}
                        value={filters.category}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="min-price" className="block text-xs text-slate-400 mb-2">
                        Minimum price (₹)
                    </label>

                    <input
                        id="min-price"
                        name="minPrice"
                        type="number"
                        min="0"
                        max="1000000"
                        step="0.01"
                        placeholder="0"
                        value={filters.minPrice}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="max-price" className="block text-xs text-slate-400 mb-2">
                        Maximum price (₹)
                    </label>

                    <input
                        id="max-price"
                        name="maxPrice"
                        type="number"
                        min="0"
                        max="1000000"
                        step="0.01"
                        placeholder="Any price"
                        value={filters.maxPrice}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">

                    <div className="min-w-0">
                        <label htmlFor="start-date" className="block text-xs text-slate-400 mb-2">
                            From date
                        </label>

                        <input
                            id="start-date"
                            name="startDate"
                            type="date"
                            value={filters.startDate}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                    <div className="min-w-0">
                        <label htmlFor="end-date" className="block text-xs text-slate-400 mb-2">
                            To date
                        </label>

                        <input
                            id="end-date"
                            name="endDate"
                            type="date"
                            value={filters.endDate}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                </div>

            </div>

            <div className="flex flex-wrap gap-3 mt-5">

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-xl px-6 py-3 font-semibold text-sm"
                >
                    <Search size={17} />
                    Search events
                </button>

                <button
                    type="button"
                    disabled={loading}
                    onClick={onReset}
                    className="flex items-center gap-2 border border-slate-700 hover:bg-slate-800 rounded-xl px-5 py-3 text-sm"
                >
                    <RotateCcw size={16} />
                    Reset filters
                </button>

            </div>

        </form>
    );
}