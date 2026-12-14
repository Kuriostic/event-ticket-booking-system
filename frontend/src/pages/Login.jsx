import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    Ticket, Mail, Lock, Eye, EyeOff,
    ArrowRight, ShieldCheck, LoaderCircle
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Login() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError('');
        setLoading(true);

        try {
            const user = await login(form);

            navigate(
                user.role === 'admin' ? '/admin' : '/events',
                { replace: true }
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to="/events" replace />;
    }

    return (
        <main className="min-h-screen grid lg:grid-cols-2">

            <section className="hidden lg:flex flex-col justify-between p-16 relative overflow-hidden bg-linear-to-br from-violet-950 via-[#15102c] to-[#080b14]">

                <div className="absolute w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] top-10 right-0 pointer-events-none" />

                <div className="flex items-center gap-3 relative">
                    <div className="bg-violet-600 p-3 rounded-xl">
                        <Ticket size={28} />
                    </div>

                    <span className="text-3xl font-bold">
                        Eventora
                    </span>
                </div>

                <div className="relative">
                    <span className="text-violet-400 uppercase tracking-[5px] text-sm">
                        Your next experience
                    </span>

                    <h1 className="text-6xl font-bold leading-tight mt-6">
                        Great moments.
                        <span className="block text-violet-400">
                            One ticket away.
                        </span>
                    </h1>

                    <p className="text-slate-400 text-lg mt-6 max-w-md leading-relaxed">
                        Discover exciting events, reserve your tickets
                        and create unforgettable memories.
                    </p>
                </div>

                <div className="flex items-center gap-3 text-slate-400 text-sm">
                    <ShieldCheck className="text-violet-400" />
                    Secure and reliable ticket reservations
                </div>

            </section>

            <section className="flex items-center justify-center p-6 sm:p-12">

                <div className="w-full max-w-md">

                    <div className="lg:hidden flex items-center gap-3 mb-10">
                        <Ticket className="text-violet-400" size={30} />
                        <span className="text-2xl font-bold">
                            Eventora
                        </span>
                    </div>

                    <p className="text-violet-400 font-medium mb-3">
                        WELCOME BACK
                    </p>

                    <h2 className="text-4xl font-bold">
                        Sign in
                    </h2>

                    <p className="text-slate-400 mt-3 mb-8">
                        Enter your credentials to continue.
                    </p>

                    {error && (
                        <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4 mb-5 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div>
                            <label htmlFor="login-email" className="block text-sm mb-2 font-medium">
                                Email address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-4 top-4 text-slate-500" size={19} />

                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    maxLength={254}
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={e => setForm({
                                        ...form,
                                        email: e.target.value
                                    })}
                                    className="w-full bg-[#111625] border border-slate-800 rounded-xl py-4 pl-12 pr-4 focus:border-violet-500 outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="login-password" className="block text-sm mb-2 font-medium">
                                Password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-4 top-4 text-slate-500" size={19} />

                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    maxLength={72}
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={e => setForm({
                                        ...form,
                                        password: e.target.value
                                    })}
                                    className="w-full bg-[#111625] border border-slate-800 rounded-xl py-4 pl-12 pr-12 focus:border-violet-500 outline-none"
                                />

                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-4 text-slate-400"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 bg-violet-600 hover:bg-violet-500 py-4 rounded-xl font-semibold"
                        >
                            {loading ? (
                                <LoaderCircle className="animate-spin" size={20} />
                            ) : (
                                <>Sign in <ArrowRight size={19} /></>
                            )}
                        </button>

                    </form>

                    <p className="text-center text-slate-400 mt-8 text-sm">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-violet-400 hover:text-violet-300 font-semibold">
                            Create account
                        </Link>
                    </p>

                </div>
            </section>
        </main>
    );
}