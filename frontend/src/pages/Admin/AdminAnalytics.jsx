import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { BarChart3, TrendingUp, PieChart, Calendar } from 'lucide-react';

const AdminAnalytics = () => {
    const [data, setData] = useState({
        byStatus: {},
        byCategory: {},
        byDuration: {},
        recentTrend: []
    });
    const [passes, setPasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);

    useEffect(() => {
        fetchAnalytics();
    }, [token]);

    const fetchAnalytics = async () => {
        try {
            const { data: passes } = await axios.get('http://localhost:5000/api/admin/passes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPasses(passes);

            // Calculate analytics
            const byStatus = {};
            const byCategory = {};
            const byDuration = {};

            passes.forEach(pass => {
                byStatus[pass.status] = (byStatus[pass.status] || 0) + 1;
                byCategory[pass.category] = (byCategory[pass.category] || 0) + 1;
                byDuration[pass.duration] = (byDuration[pass.duration] || 0) + 1;
            });

            setData({
                byStatus,
                byCategory,
                byDuration,
            });
        } catch (error) {
            console.error("Error fetching analytics", error);
        } finally {
            setLoading(false);
        }
    };

    const AnalyticsCard = ({ title, icon: Icon, data, color }) => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
                <div className={`p-2 rounded-lg ${color}`}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>

            <div className="space-y-4">
                {Object.entries(data).map(([key, value]) => {
                    const total = Object.values(data).reduce((a, b) => a + b, 0);
                    const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                    
                    return (
                        <div key={key}>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-gray-700">{key}</span>
                                <span className="text-sm font-bold text-gray-900">{value}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div 
                                    className="h-2 rounded-full transition-all duration-300"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: color.replace('bg-', '').split('-')[0] === 'blue' ? '#3b82f6' :
                                                       color.replace('bg-', '').split('-')[0] === 'green' ? '#10b981' :
                                                       color.replace('bg-', '').split('-')[0] === 'purple' ? '#a855f7' : '#f59e0b'
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Reports</h1>
                <p className="text-gray-600">System performance and pass distribution insights</p>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Total Passes</h3>
                        <div className="p-2 rounded-lg bg-blue-500">
                            <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{loading ? '-' : passes.length}</p>
                    <p className="text-xs text-gray-500 mt-2">All pass applications</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Approval Rate</h3>
                        <div className="p-2 rounded-lg bg-green-500">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                        {loading ? '-' : passes.length > 0 ? Math.round((passes.filter(p => p.status === 'Approved').length / passes.length) * 100) : 0}%
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Approved applications</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Pending</h3>
                        <div className="p-2 rounded-lg bg-yellow-500">
                            <Calendar className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                        {loading ? '-' : passes.filter(p => p.status === 'Pending').length}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Awaiting review</p>
                </div>
            </div>

            {/* Analytics Cards */}
            {!loading && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <AnalyticsCard 
                        title="Pass Status Distribution" 
                        icon={PieChart}
                        data={data.byStatus}
                        color="bg-blue-500"
                    />
                    <AnalyticsCard 
                        title="Pass Categories" 
                        icon={BarChart3}
                        data={data.byCategory}
                        color="bg-green-500"
                    />
                    <AnalyticsCard 
                        title="Duration Distribution" 
                        icon={Calendar}
                        data={data.byDuration}
                        color="bg-purple-500"
                    />
                </div>
            )}

            {loading && (
                <div className="flex justify-center items-center py-32">
                    <div className="w-8 h-8 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    );
};

export default AdminAnalytics;
