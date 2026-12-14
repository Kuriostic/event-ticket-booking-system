import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Events from './pages/Events';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';

function DashboardLayout() {
    return (
        <div className="min-h-screen bg-[#080b14]">
            <Navbar />
            <Outlet />

            <footer className="border-t border-slate-800 mt-16 py-8 text-center text-sm text-slate-500">
                © {new Date().getFullYear()} Eventora.
                All rights reserved.
            </footer>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Routes>

                    <Route
                        path="/"
                        element={<Navigate to="/events" replace />}
                    />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>

                        <Route element={<DashboardLayout />}>

                            <Route
                                path="/events"
                                element={<Events />}
                            />

                            <Route
                                path="/bookings"
                                element={<MyBookings />}
                            />

                            <Route element={<ProtectedRoute adminOnly />}>

                                <Route
                                    path="/admin"
                                    element={<AdminDashboard />}
                                />

                            </Route>

                        </Route>

                    </Route>

                    <Route
                        path="*"
                        element={<Navigate to="/events" replace />}
                    />

                </Routes>

            </AuthProvider>
        </BrowserRouter>
    );
}