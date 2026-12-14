import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import {
    Ticket, User, Mail, Lock, Eye,
    EyeOff, ArrowRight, LoaderCircle,
    ShieldCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

export default function Register() {
    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError('');

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (new TextEncoder().encode(form.password).length > 72) {
            setError('Password must not exceed 72 UTF-8 bytes.');
            return;
        }

        setLoading(true);

        try {
            await register({
                name: form.name,
                email: form.email,
                password: form.password
            });

            navigate('/login', { replace: true });

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to="/events" replace />;
    }

    const inputClass =
        'w-full bg-[#111625] border border-slate-800 rounded-xl py-3.5 pl-12 pr-12 focus:border-violet-500 outline-none';

    return (
        <main className="min-h-screen grid lg:grid-cols-2">

            <section className="hidden lg:flex flex-col justify-between p-16 bg-linear-to-br from-violet-950 via-[#15102c] to-[#080b14]">

                <div className="flex items-center gap-3">
                    <div className="bg-violet-600 p-3 rounded-xl">
                        <Ticket size={28} />
                    </div>

                    <span className="text-3xl font-bold">
                        Eventora
                    </span>
                </div>

                <div>
                    <p className="text-violet-400 uppercase tracking-[5px] text-sm">
                        Start your journey
                    </p>

                    <h1 className="text-6xl font-bold leading-tight mt-6">
                        Discover more.
                        <span className="block text-violet-400">
                            Experience life.
                        </span>
                    </h1>

                    <p className="text-slate-400 text-lg mt-6 max-w-md">
                        Create your account and explore a world
                        of exciting events and experiences.
                    </p>
                </div>

                <div className="flex gap-3 items-center text-slate-400 text-sm">
                    <ShieldCheck className="text-violet-400" />
                    Your account information is protected
                </div>

            </section>

            <section className="flex items-center justify-center p-6 sm:p-12">

                <div className="w-full max-w-md">

                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <Ticket className="text-violet-400" size={30} />
                        <span className="text-2xl font-bold">
                            Eventora
                        </span>
                    </div>

                    <p className="text-violet-400 font-medium mb-3">
                        GET STARTED
                    </p>

                    <h2 className="text-4xl font-bold">
                        Create account
                    </h2>

                    <p className="text-slate-400 mt-3 mb-7">
                        Your next great experience starts here.
                    </p>

                    {error && (
                        <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl mb-5 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label htmlFor="register-name" className="block text-sm mb-2">
                                Full name
                            </label>

                            <div className="relative">
                                <User size={19} className="absolute left-4 top-4 text-slate-500" />

                                <input
                                    id="register-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Your full name"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="register-email" className="block text-sm mb-2">
                                Email address
                            </label>

                            <div className="relative">
                                <Mail size={19} className="absolute left-4 top-4 text-slate-500" />

                                <input
                                    id="register-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    maxLength={254}
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="register-password" className="block text-sm mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <Lock size={19} className="absolute left-4 top-4 text-slate-500" />

                                <input
                                    id="register-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
                                    minLength={12}
                                    maxLength={72}
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Create a strong password"
                                    className={inputClass}
                                />

                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-4 text-slate-400"
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>

                            <p className="text-xs text-slate-500 mt-2">
                                Use at least 12 characters.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="confirm-password" className="block text-sm mb-2">
                                Confirm password
                            </label>

                            <div className="relative">
                                <Lock size={19} className="absolute left-4 top-4 text-slate-500" />

                                <input
                                    id="confirm-password"
                                    name="confirmPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
                                    maxLength={72}
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    className={inputClass}
                                />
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
                                <>Create account <ArrowRight size={19} /></>
                            )}
                        </button>

                    </form>

                    <p className="text-center text-slate-400 mt-7 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-violet-400 font-semibold">
                            Sign in
                        </Link>
                    </p>

                </div>
            </section>
        </main>
    );
}