import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import UserDashboard from './pages/Dashboard/UserDashboard';
import ApplyPass from './pages/Dashboard/ApplyPass';
import PassDetails from './pages/Dashboard/PassDetails';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children, roleRequired }) => {
    const { user } = useContext(AuthContext);
    
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (roleRequired && user.role !== roleRequired) {
        return <Navigate to="/" replace />; // Redirect to default page if unauthorized
    }

    return children;
};

const App = () => {
    const { user } = useContext(AuthContext);

    return (
        <Router>
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                {user && <Navbar />}
                <div className="flex-grow">
                    <Routes>
                        <Route path="/" element={<Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        
                        {/* User Routes */}
                        <Route path="/dashboard" element={
                            <ProtectedRoute roleRequired="user">
                                <UserDashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/apply" element={
                            <ProtectedRoute roleRequired="user">
                                <ApplyPass />
                            </ProtectedRoute>
                        } />
                        <Route path="/pass/:id" element={
                            <ProtectedRoute>
                                <PassDetails />
                            </ProtectedRoute>
                        } />

                        {/* Admin Routes */}
                        <Route path="/admin" element={
                            <ProtectedRoute roleRequired="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        } />
                    </Routes>
                </div>
            </div>
        </Router>
    );
};

export default App;
