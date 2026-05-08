import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { CheckCircle, XCircle, Filter, Loader2, LayoutDashboard } from 'lucide-react';

const AdminPassManagement = () => {
    const [passes, setPasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const [filter, setFilter] = useState('All');
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchPasses();
    }, [token]);

    // Poll for updates (new applications / status changes)
    useEffect(() => {
        const interval = setInterval(() => {
            fetchPasses();
        }, 8000);
        return () => clearInterval(interval);
    }, [token]);

    const fetchPasses = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/admin/passes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // sort newest first so recent applications appear on top
            data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setPasses(data);
        } catch (error) {
            console.error("Error fetching passes", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        setActionLoading(id);
        try {
            await axios.put(`http://localhost:5000/api/admin/passes/${id}/approve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchPasses();
        } catch (error) {
            console.error("Approval failed", error);
            alert(error.response?.data?.message || "Action failed");
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (id) => {
        setActionLoading(id);
        try {
            await axios.put(`http://localhost:5000/api/admin/passes/${id}/reject`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchPasses();
        } catch (error) {
            console.error("Rejection failed", error);
            alert(error.response?.data?.message || "Action failed");
        } finally {
            setActionLoading(null);
        }
    };

    const filteredPasses = passes.filter(p => filter === 'All' ? true : p.status === filter);

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Pass Management</h1>
                <p className="text-gray-600">Review and approve transport pass applications</p>
            </div>

            {/* Filter Bar */}
            <div className="mb-6 flex items-center p-1 bg-white rounded-lg border border-gray-200 shadow-sm w-fit">
                <Filter className="w-4 h-4 text-gray-400 mx-3" />
                {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap ${filter === status ? 'bg-black text-white shadow' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Pass Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center py-32">
                        <div className="w-8 h-8 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                                    <th className="p-5 font-semibold">Passenger Info</th>
                                    <th className="p-5 font-semibold">Route Details</th>
                                    <th className="p-5 font-semibold">Category</th>
                                    <th className="p-5 font-semibold">Date Applied</th>
                                    <th className="p-5 font-semibold">Status</th>
                                    <th className="p-5 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredPasses.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-12 text-center text-gray-400">
                                            <div className="flex flex-col items-center justify-center">
                                                <LayoutDashboard className="w-10 h-10 text-gray-300 mb-3" />
                                                <p className="text-sm font-medium">No passes found in this category.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredPasses.map(pass => (
                                    <tr key={pass._id} className="hover:bg-gray-50/50 transition-colors duration-200">
                                        <td className="p-5">
                                            <div className="font-bold text-gray-900 text-sm mb-0.5">{pass.name}</div>
                                            <div className="text-xs text-gray-500 font-medium">{pass.userId?.email}</div>
                                            <div className="text-xs text-gray-400">{pass.userId?.phone}</div>
                                        </td>
                                        <td className="p-5">
                                            <div className="font-semibold text-gray-900 text-sm mb-1">{pass.route}</div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center space-x-2">
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-bold uppercase tracking-wider">{pass.duration}</span>
                                                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded font-bold uppercase tracking-wider">{pass.category}</span>
                                            </div>
                                        </td>
                                        <td className="p-5 text-sm text-gray-600 font-medium">
                                            {new Date(pass.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </td>
                                        <td className="p-5">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                                pass.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                pass.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {pass.status === 'Approved' && <CheckCircle className="w-3 h-3 mr-1"/>}
                                                {pass.status === 'Rejected' && <XCircle className="w-3 h-3 mr-1"/>}
                                                {pass.status === 'Pending' && <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse"></div>}
                                                {pass.status}
                                            </span>
                                        </td>
                                        <td className="p-5 text-right">
                                            {pass.status === 'Pending' ? (
                                                <div className="flex justify-end space-x-2">
                                                    <button 
                                                        onClick={() => handleApprove(pass._id)} 
                                                        disabled={actionLoading === pass._id}
                                                        className="flex items-center justify-center bg-white text-green-600 p-2 rounded-lg border border-green-200 hover:bg-green-50 transition-all duration-200 disabled:opacity-50" 
                                                        title="Approve"
                                                    >
                                                        {actionLoading === pass._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                                    </button>
                                                    <button 
                                                        onClick={() => handleReject(pass._id)} 
                                                        disabled={actionLoading === pass._id}
                                                        className="flex items-center justify-center bg-white text-red-600 p-2 rounded-lg border border-red-200 hover:bg-red-50 transition-all duration-200 disabled:opacity-50" 
                                                        title="Reject"
                                                    >
                                                        {actionLoading === pass._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-medium">No action</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPassManagement;
