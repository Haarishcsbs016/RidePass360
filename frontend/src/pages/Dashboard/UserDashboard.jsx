import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Ticket, CheckCircle, XCircle, ChevronRight, Plus, MapPin } from 'lucide-react';

const UserDashboard = () => {
    const [passes, setPasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPasses = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/passes/my-passes', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPasses(data);
            } catch (error) {
                console.error("Error fetching passes", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPasses();

        // Poll for updates so the user sees admin approvals and generated QR codes
        const interval = setInterval(() => {
            fetchPasses();
        }, 8000);

        return () => clearInterval(interval);
    }, [token]);

    const getStatusStyle = (status) => {
        switch(status) {
            case 'Approved': return { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="w-3.5 h-3.5 mr-1"/> };
            case 'Rejected': return { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle className="w-3.5 h-3.5 mr-1"/> };
            default: return { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse"></div> };
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 p-6 pt-10 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Passes</h1>
                        <p className="text-gray-500 mt-1 text-sm">Manage and view your active transport access</p>
                    </div>
                    <Link to="/apply" className="flex items-center bg-black text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors duration-200 shadow-sm">
                        <Plus className="w-4 h-4 mr-1.5" />
                        Apply for New Pass
                    </Link>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-32">
                        <div className="w-8 h-8 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
                    </div>
                ) : passes.length === 0 ? (
                    <div className="premium-card p-16 text-center max-w-2xl mx-auto mt-10">
                        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Ticket className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Passes</h3>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">You haven't applied for any transport passes yet. Apply now to experience seamless digital travel.</p>
                        <Link to="/apply" className="inline-flex items-center text-blue-600 font-semibold hover:text-blue-700 transition-colors group text-sm">
                            Start your application <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {passes.map(pass => {
                            const statusStyle = getStatusStyle(pass.status);
                            return (
                                <div key={pass._id} className="premium-card overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col group cursor-pointer" onClick={() => navigate(`/pass/${pass._id}`)}>
                                    <div className="p-6 pb-0 flex-grow">
                                        <div className="flex justify-between items-start mb-4">
                                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                {pass.duration}
                                            </span>
                                            <span className={`flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.text}`}>
                                                {statusStyle.icon}
                                                {pass.status}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-1 line-clamp-1">{pass.route}</h3>
                                        <p className="text-sm text-gray-500 mb-6">{pass.category} Pass</p>
                                        
                                        <div className="space-y-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-500">Valid Until</span>
                                                <span className="font-semibold text-gray-900">
                                                    {pass.expiryDate ? new Date(pass.expiryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pending Approval'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-500">Pass ID</span>
                                                <span className="font-mono text-xs text-gray-400">...{pass._id.substring(pass._id.length - 6)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 pt-0 mt-auto border-t border-gray-50 group-hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center justify-center w-full py-2.5 text-blue-600 font-semibold text-sm">
                                            View Digital Pass
                                            <ChevronRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
