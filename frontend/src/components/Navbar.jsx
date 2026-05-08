import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, Ticket } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                <Link to="/" className="text-xl font-bold flex items-center space-x-2.5 group">
                    <div className="bg-black text-white p-1.5 rounded-lg group-hover:scale-105 transition-transform duration-200 shadow-sm">
                        <Ticket className="w-5 h-5" />
                    </div>
                    <span className="text-gray-900 tracking-tight">SmartPass</span>
                </Link>
                
                <div className="flex items-center space-x-8">
                    {user?.role === 'user' && (
                        <div className="hidden md:flex items-center space-x-6">
                            <Link to="/dashboard" className={`text-sm font-medium transition-colors duration-200 ${isActive('/dashboard') ? 'text-black' : 'text-gray-500 hover:text-gray-900'}`}>My Passes</Link>
                            <Link to="/apply" className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors duration-200 shadow-sm">Apply Now</Link>
                        </div>
                    )}
                    {user?.role === 'admin' && (
                        <Link to="/admin" className={`text-sm font-medium transition-colors duration-200 ${isActive('/admin') ? 'text-black' : 'text-gray-500 hover:text-gray-900'}`}>Admin Dashboard</Link>
                    )}
                    
                    {user && (
                        <div className="flex items-center space-x-5 border-l border-gray-200 pl-5">
                            <div className="flex items-center space-x-2.5">
                                <div className="bg-gray-100 p-1.5 rounded-full border border-gray-200">
                                    <User className="w-4 h-4 text-gray-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="flex items-center justify-center p-2 text-gray-400 hover:text-red-500 transition-colors duration-200"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
