import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { ArrowLeft, Download, CheckCircle, Clock, XCircle, Bus, MapPin, Calendar, User, Ticket } from 'lucide-react';

const PassDetails = () => {
    const { id } = useParams();
    const { token } = useContext(AuthContext);
    const [pass, setPass] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPassDetails = async () => {
            try {
                const { data } = await axios.get(`http://localhost:5000/api/passes/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPass(data);
            } catch (error) {
                console.error("Error fetching pass details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPassDetails();
    }, [id, token]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
        </div>
    );
    if (!pass) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white border border-red-200 text-red-600 px-8 py-4 rounded-xl font-bold shadow-sm">Pass not found</div>
        </div>
    );

    const getStatusBadge = (status) => {
        switch(status) {
            case 'Approved': return <span className="bg-green-100 text-green-700 flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider"><CheckCircle className="w-3.5 h-3.5 mr-1"/> ACTIVE</span>;
            case 'Rejected': return <span className="bg-red-100 text-red-700 flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider"><XCircle className="w-3.5 h-3.5 mr-1"/> REJECTED</span>;
            default: return <span className="bg-yellow-100 text-yellow-700 flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider"><Clock className="w-3.5 h-3.5 mr-1"/> PENDING</span>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-8 flex flex-col items-center justify-center bg-pattern">
            <div className="w-full max-w-2xl mb-6 flex justify-between items-center print:hidden">
                <Link to="/dashboard" className="inline-flex items-center text-gray-500 hover:text-gray-900 font-medium transition-colors text-sm">
                    <ArrowLeft className="w-4 h-4 mr-1.5" />
                    Back to Dashboard
                </Link>
                {pass.status === 'Approved' && (
                    <button onClick={handlePrint} className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-900 px-4 py-2 rounded-lg font-medium text-sm shadow-sm transition-all flex items-center">
                        <Download className="w-4 h-4 mr-2" />
                        Export Pass
                    </button>
                )}
            </div>

            <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 overflow-hidden border border-gray-100 relative print:shadow-none print:border-gray-200">
                {/* Header Pattern */}
                <div className="bg-gray-900 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full filter blur-[100px] opacity-30 -translate-y-1/2 translate-x-1/3"></div>
                    
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <div className="flex items-center space-x-2 mb-1.5 text-gray-400">
                                <Ticket className="w-4 h-4" />
                                <h2 className="text-xs font-bold uppercase tracking-widest">Digital Pass</h2>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{pass.route}</h1>
                        </div>
                        <div className="shrink-0 mt-1">
                            {getStatusBadge(pass.status)}
                        </div>
                    </div>
                </div>

                <div className="p-8 flex flex-col md:flex-row gap-8 items-start">
                    
                    {/* QR Code Section */}
                    <div className="w-full md:w-1/3 flex flex-col items-center border-r border-dashed border-gray-200 pr-0 md:pr-8">
                        {pass.qrCode ? (
                            <div className="bg-white p-2 border border-gray-200 rounded-xl shadow-sm mb-4">
                                <img src={pass.qrCode} alt="QR Code" className="w-32 h-32 object-contain" />
                            </div>
                        ) : (
                            <div className="w-32 h-32 bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 mb-4 p-4">
                                <Clock className="w-6 h-6 mb-2 opacity-50" />
                                <span className="text-[10px] text-center font-bold uppercase tracking-wider">Awaiting Approval</span>
                            </div>
                        )}
                        <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">ID: ...{pass._id.substring(pass._id.length - 8)}</p>
                    </div>

                    {/* Details Section */}
                    <div className="w-full md:w-2/3">
                        <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Passenger Name</p>
                                <p className="font-bold text-gray-900">{pass.name}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Pass Category</p>
                                <p className="font-bold text-gray-900">{pass.category}</p>
                            </div>
                            
                            <div className="col-span-2 py-4 border-y border-gray-100">
                                <div className="flex items-start space-x-3 mb-4">
                                    <div className="mt-1">
                                        <div className="w-2.5 h-2.5 rounded-full border-2 border-gray-900"></div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-0.5">Boarding</p>
                                        <p className="font-bold text-gray-900 text-sm">{pass.boardingPoint}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <div className="mt-1">
                                        <MapPin className="w-3 h-3 text-blue-600 -ml-0.5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-0.5">Destination</p>
                                        <p className="font-bold text-gray-900 text-sm">{pass.destination}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Duration</p>
                                <p className="font-bold text-gray-900">{pass.duration}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Valid Until</p>
                                <p className={`font-bold ${pass.expiryDate ? 'text-gray-900' : 'text-gray-400 text-sm'}`}>
                                    {pass.expiryDate ? new Date(pass.expiryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Upon Approval'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Decor */}
                <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="flex items-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <Bus className="w-4 h-4 mr-2"/> SmartPass Global
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium bg-white px-2 py-1 rounded border border-gray-200 uppercase">Non-transferable</span>
                </div>
            </div>
        </div>
    );
};

export default PassDetails;
