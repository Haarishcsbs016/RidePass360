import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Ticket, ArrowRight, Loader2 } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/register', formData);
            login({ id: data._id, name: data.name, email: data.email, role: data.role }, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 bg-pattern py-12 px-4 sm:px-6 font-sans">
            <div className="w-full max-w-md">
                
                <div className="premium-card p-10 shadow-xl shadow-gray-200/50">
                    <div className="flex justify-center mb-6">
                        <div className="bg-black p-4 rounded-2xl shadow-sm">
                            <Ticket className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-center text-gray-900 mb-2 tracking-tight">Create Account</h2>
                    <p className="text-center text-gray-500 font-medium mb-8 text-sm">Join to apply for your transport pass easily</p>
                    
                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm font-semibold flex items-center">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                            {error}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                            <input 
                                type="text" name="name"
                                className="w-full bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400 text-sm font-medium"
                                value={formData.name} onChange={handleChange} required placeholder="John Doe"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                            <input 
                                type="email" name="email"
                                className="w-full bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400 text-sm font-medium"
                                value={formData.email} onChange={handleChange} required placeholder="john@example.com"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                            <input 
                                type="text" name="phone"
                                className="w-full bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400 text-sm font-medium"
                                value={formData.phone} onChange={handleChange} required placeholder="+1 234 567 8900"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
                            <input 
                                type="password" name="password"
                                className="w-full bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400 text-sm font-medium"
                                value={formData.password} onChange={handleChange} required placeholder="••••••••"
                            />
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full bg-black text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-gray-800 transition-all duration-200 flex items-center justify-center group mt-4 shadow-sm disabled:opacity-70">
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <span>Create Account</span>
                                    <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                    <div className="mt-8 text-center text-sm font-medium text-gray-500">
                        Already have an account? <Link to="/login" className="text-black font-bold hover:underline ml-1">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
