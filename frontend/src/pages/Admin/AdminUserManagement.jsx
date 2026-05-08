import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Users, Mail, Phone, Shield, Loader2, LayoutDashboard } from 'lucide-react';

const AdminUserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const [filterRole, setFilterRole] = useState('All');

    useEffect(() => {
        fetchUsers();
    }, [token]);

    const fetchUsers = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(data);
        } catch (error) {
            console.error("Error fetching users", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(u => filterRole === 'All' ? true : u.role === filterRole);

    const getRoleBadge = (role) => {
        return role === 'admin' 
            ? 'bg-purple-100 text-purple-700' 
            : 'bg-blue-100 text-blue-700';
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
                <p className="text-gray-600">Manage and view all system users</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Total Users</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '-' : users.length}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-500">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Regular Users</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '-' : users.filter(u => u.role === 'user').length}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-500">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Admin Users</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '-' : users.filter(u => u.role === 'admin').length}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-purple-500">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter */}
            <div className="mb-6 flex items-center p-1 bg-white rounded-lg border border-gray-200 shadow-sm w-fit">
                <Users className="w-4 h-4 text-gray-400 mx-3" />
                {['All', 'user', 'admin'].map(role => (
                    <button
                        key={role}
                        onClick={() => setFilterRole(role)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap ${filterRole === role ? 'bg-black text-white shadow' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                    >
                        {role === 'All' ? 'All' : role.charAt(0).toUpperCase() + role.slice(1)}
                    </button>
                ))}
            </div>

            {/* Users Table */}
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
                                    <th className="p-5 font-semibold">Name</th>
                                    <th className="p-5 font-semibold">Email</th>
                                    <th className="p-5 font-semibold">Phone</th>
                                    <th className="p-5 font-semibold">Role</th>
                                    <th className="p-5 font-semibold">Member Since</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-12 text-center text-gray-400">
                                            <div className="flex flex-col items-center justify-center">
                                                <LayoutDashboard className="w-10 h-10 text-gray-300 mb-3" />
                                                <p className="text-sm font-medium">No users found.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.map(user => (
                                    <tr key={user._id} className="hover:bg-gray-50/50 transition-colors duration-200">
                                        <td className="p-5">
                                            <div className="font-bold text-gray-900 text-sm flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold mr-3">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                {user.name}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center text-gray-600 text-sm">
                                                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                {user.email}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center text-gray-600 text-sm">
                                                <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                                {user.phone || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getRoleBadge(user.role)}`}>
                                                {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-5 text-sm text-gray-600">
                                            {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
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

export default AdminUserManagement;
