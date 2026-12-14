import {
    Navigate,
    Outlet
} from 'react-router-dom';

import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({
    adminOnly = false
}) {
    const {
        isAuthenticated,
        isAdmin
    } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !isAdmin) {
        return <Navigate to="/events" replace />;
    }

    return <Outlet />;
}