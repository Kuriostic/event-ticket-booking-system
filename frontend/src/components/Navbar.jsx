import { useState, createElement } from 'react';

import {
    Link, NavLink, useNavigate
} from 'react-router-dom';

import {
    Ticket, Compass, CalendarCheck,
    LayoutDashboard, LogOut, Menu, X
} from 'lucide-react';

import { useAuth } from '../context/useAuth';

export default function Navbar() {
    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const links = [
        {
            to: '/events',
            label: 'Explore Events',
            icon: Compass
        },
        {
            to: '/bookings',
            label: 'My Bookings',
            icon: CalendarCheck
        }
    ];

    if (isAdmin) {
        links.push({
            to: '/admin',
            label: 'Admin Dashboard',
            icon: LayoutDashboard
        });
    }

    const handleLogout = () => {
        setMenuOpen(false);
        logout();
        navigate('/login', { replace: true });
    };

    const linkClass = ({ isActive }) =>
        `flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${
            isActive
                ? 'bg-violet-500/15 text-violet-300'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`;

    return (
        <header className="sticky top-0 z-50 bg-[#080b14]/95 backdrop-blur-xl border-b border-slate-800">

            <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">

                <Link
                    to="/events"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3"
                >
                    <div className="bg-violet-600 p-2.5 rounded-xl">
                        <Ticket size={23} />
                    </div>

                    <span className="text-xl font-bold tracking-tight">
                        Eventora
                    </span>
                </Link>

                <nav className="hidden lg:flex items-center gap-2">

                    {links.map(({ to, label, icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={linkClass}
                        >
                            {createElement(icon, { size: 18 })}
                            {label}
                        </NavLink>
                    ))}

                </nav>

                <div className="hidden lg:flex items-center gap-4">

                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-300 font-bold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <p className="text-sm font-semibold max-w-36 truncate">
                                {user?.name}
                            </p>

                            <p className="text-xs text-slate-500 capitalize">
                                {user?.role}
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Sign out"
                        title="Sign out"
                        className="p-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                        <LogOut size={20} />
                    </button>

                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen(previous => !previous)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                    className="lg:hidden p-2"
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

            </div>

            {menuOpen && (
                <nav className="lg:hidden border-t border-slate-800 p-4 space-y-2">

                    {links.map(({ to, label, icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={linkClass}
                            onClick={() => setMenuOpen(false)}
                        >
                            {createElement(icon, { size: 18 })}
                            {label}
                        </NavLink>
                    ))}

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 text-red-400 p-4 w-full"
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>

                </nav>
            )}

        </header>
    );
}