import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Ticket, Users, CheckCircle, XCircle, Clock, TrendingUp, Loader2 } from 'lucide-react';

const AdminOverview = () => {
    const [stats, setStats] = useState({
        totalPasses: 0,
        approvedPasses: 0,
        rejectedPasses: 0,
        pendingPasses: 0,
        totalUsers: 0,
    });
    const [passes, setPasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const { token } = useContext(AuthContext);

    useEffect(() => {
        fetchStats();
    }, [token]);

    // Poll for new passes so admin sees new applications in near real-time
    useEffect(() => {
        const interval = setInterval(() => {
            fetchStats();
        }, 8000);
        return () => clearInterval(interval);
    }, [token]);

    const fetchStats = async () => {
        try {
            const passesRes = await axios.get('http://localhost:5000/api/admin/passes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });

            const passes = passesRes.data;
            // sort newest first
            passes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setPasses(passes);

            setStats({
                totalPasses: passes.length,
                approvedPasses: passes.filter(p => p.status === 'Approved').length,
                rejectedPasses: passes.filter(p => p.status === 'Rejected').length,
                pendingPasses: passes.filter(p => p.status === 'Pending').length,
                totalUsers: usersRes.data.length,
            });
        } catch (error) {
            console.error("Error fetching stats", error);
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
            await fetchStats();
        } catch (error) {
            console.error('Approve error', error);
            alert(error.response?.data?.message || 'Approve failed');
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
            await fetchStats();
        } catch (error) {
            console.error('Reject error', error);
            alert(error.response?.data?.message || 'Reject failed');
        } finally {
            setActionLoading(null);
        }
    };

    const StatCard = ({ icon: Icon, label, value, color }) => (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-600 text-sm font-medium">{label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '-' : value}</p>
                </div>
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
                <p className="text-gray-600">Welcome back! Here's your system status at a glance.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <StatCard 
                    icon={Ticket} 
                    label="Total Passes" 
                    value={stats.totalPasses}
                    color="bg-blue-500"
                />
                <StatCard 
                    icon={Clock} 
                    label="Pending" 
                    value={stats.pendingPasses}
                    color="bg-yellow-500"
                />
                <StatCard 
                    icon={CheckCircle} 
                    label="Approved" 
                    value={stats.approvedPasses}
                    color="bg-green-500"
                />
                <StatCard 
                    icon={XCircle} 
                    label="Rejected" 
                    value={stats.rejectedPasses}
                    color="bg-red-500"
                />
                <StatCard 
                    icon={Users} 
                    label="Total Users" 
                    value={stats.totalUsers}
                    color="bg-purple-500"
                />
            </div>

            {/* Recent Passes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                    Recent Pass Applications
                </h2>
                
                {loading ? (
                    <div className="flex justify-center py-8">
                        <div className="w-8 h-8 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-gray-200">
                                <tr className="text-gray-600 font-semibold text-xs uppercase tracking-wider">
                                    <th className="pb-3 px-3">Passenger</th>
                                    <th className="pb-3 px-3">Route</th>
                                    <th className="pb-3 px-3">Duration</th>
                                    <th className="pb-3 px-3">Status</th>
                                    <th className="pb-3 px-3">Applied</th>
                                    <th className="pb-3 px-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {passes.slice(0, 8).map(pass => (
                                    <tr key={pass._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-3">
                                            <div className="font-semibold text-gray-900">{pass.name}</div>
                                            <div className="text-xs text-gray-500">{pass.userId?.email}</div>
                                        </td>
                                        <td className="py-4 px-3 text-gray-700">{pass.route}</td>
                                        <td className="py-4 px-3">
                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded font-medium">
                                                {pass.duration}
                                            </span>
                                        </td>
                                        <td className="py-4 px-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                                pass.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                pass.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {pass.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-3 text-gray-600 text-xs">
                                            {new Date(pass.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-4 px-3 text-right">
                                            {pass.status === 'Pending' ? (
                                                <div className="flex items-center justify-end space-x-2">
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
                                                <span className="text-xs text-gray-500">—</span>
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

export default AdminOverview;
