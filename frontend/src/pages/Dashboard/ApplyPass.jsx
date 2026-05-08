import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { MapPin, Calendar, User, CreditCard, ChevronRight, CheckCircle, Navigation, Loader2, Smartphone, ShieldCheck, Ticket } from 'lucide-react';

const ApplyPass = () => {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        route: '',
        boardingPoint: '',
        destination: '',
        duration: 'Monthly',
        category: 'General'
    });
    const [passId, setPassId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Payment States
    const [paymentMethod, setPaymentMethod] = useState('upi'); // upi or card
    const [upiApp, setUpiApp] = useState('gpay');
    const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, redirecting, processing, success, failed

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const getPrice = () => {
        let base = 500;
        if (formData.duration === 'Weekly') base = 150;
        if (formData.duration === 'Quarterly') base = 1300;
        if (formData.category === 'Student') base = base * 0.5;
        return base;
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const { data } = await axios.post('http://localhost:5000/api/passes/apply', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPassId(data._id);
            setStep(2);
        } catch (error) {
            console.error("Apply failed", error);
            alert("Application failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const simulatePaymentFlow = () => {
        if (paymentMethod === 'upi') {
            setPaymentStatus('redirecting');
            setTimeout(() => {
                setPaymentStatus('processing');
                completePaymentAPI();
            }, 2000);
        } else {
            setPaymentStatus('processing');
            completePaymentAPI();
        }
    };

    const completePaymentAPI = async () => {
        setTimeout(async () => {
            try {
                await axios.post('http://localhost:5000/api/passes/payment', {
                    passId,
                    amount: getPrice(),
                    paymentStatus: 'Success',
                    transactionId: 'TXN' + Math.floor(Math.random() * 1000000000)
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPaymentStatus('success');
                setTimeout(() => navigate('/dashboard'), 2500);
            } catch (error) {
                console.error("Payment failed", error);
                setPaymentStatus('failed');
            }
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 p-4 sm:p-8 font-sans flex items-center justify-center">
            
            {/* FULL SCREEN PAYMENT SIMULATION OVERLAY */}
            {step === 2 && (paymentStatus === 'redirecting' || paymentStatus === 'processing' || paymentStatus === 'success') && (
                <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center">
                    {paymentStatus === 'redirecting' && (
                        <div className="flex flex-col items-center animate-pop-in">
                            <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-sm mb-6">
                                {upiApp === 'gpay' && <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="GPay" className="w-12" />}
                                {upiApp === 'phonepe' && <img src="https://download.logo.wine/logo/PhonePe/PhonePe-Logo.wine.png" alt="PhonePe" className="w-16 object-contain" />}
                                {upiApp === 'paytm' && <img src="https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg" alt="Paytm" className="w-16 object-contain" />}
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Redirecting to {upiApp === 'gpay' ? 'Google Pay' : upiApp === 'phonepe' ? 'PhonePe' : 'Paytm'}...</h2>
                            <p className="text-gray-500 font-medium">Please do not refresh the page or press back.</p>
                            <Loader2 className="w-6 h-6 text-blue-600 animate-spin mt-8" />
                        </div>
                    )}
                    
                    {paymentStatus === 'processing' && (
                        <div className="flex flex-col items-center animate-pop-in">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                                <ShieldCheck className="w-10 h-10 text-blue-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing Payment</h2>
                            <p className="text-gray-500 font-medium text-center max-w-sm">We are securely verifying your transaction with the bank.</p>
                            <div className="w-48 h-1.5 bg-gray-100 rounded-full mt-8 overflow-hidden">
                                <div className="h-full bg-blue-600 rounded-full animate-[progress_2s_ease-in-out_infinite] w-1/2"></div>
                            </div>
                        </div>
                    )}

                    {paymentStatus === 'success' && (
                        <div className="flex flex-col items-center animate-pop-in">
                            <svg className="w-24 h-24 text-green-500 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" className="animate-draw-check" />
                            </svg>
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
                            <p className="text-gray-500 font-medium">₹{getPrice()} paid securely. Redirecting you to the dashboard...</p>
                        </div>
                    )}
                </div>
            )}

            <div className="w-full max-w-3xl premium-card overflow-hidden">
                
                {/* Header */}
                <div className="p-8 sm:p-10 border-b border-gray-100 text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">
                        {step === 1 ? 'Pass Application' : 'Secure Checkout'}
                    </h2>
                    <p className="text-gray-500 text-sm">
                        {step === 1 ? 'Enter your travel details below.' : 'Complete your payment securely.'}
                    </p>
                </div>

                {step === 1 && (
                    <form onSubmit={handleApply} className="p-8 sm:p-10 space-y-6 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                <input type="text" name="name" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Route Selection</label>
                                <div className="relative">
                                    <select name="route" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all appearance-none" value={formData.route} onChange={handleChange} required>
                                        <option value="" disabled>Select your route</option>
                                        <option value="City Center - North Park">City Center - North Park</option>
                                        <option value="Downtown - South Suburbs">Downtown - South Suburbs</option>
                                        <option value="East Side - West End">East Side - West End</option>
                                        <option value="University Express">University Express</option>
                                    </select>
                                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 rotate-90" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Boarding Point</label>
                                <input type="text" name="boardingPoint" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400" value={formData.boardingPoint} onChange={handleChange} required placeholder="Central Station" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Destination</label>
                                <input type="text" name="destination" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all placeholder-gray-400" value={formData.destination} onChange={handleChange} required placeholder="Tech Park" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Pass Duration</label>
                                <div className="relative">
                                    <select name="duration" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all appearance-none" value={formData.duration} onChange={handleChange}>
                                        <option value="Weekly">Weekly</option>
                                        <option value="Monthly">Monthly</option>
                                        <option value="Quarterly">Quarterly</option>
                                    </select>
                                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 rotate-90" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Category</label>
                                <div className="relative">
                                    <select name="category" className="w-full bg-gray-50 border border-gray-200 text-gray-900 px-4 py-3 rounded-xl focus:ring-2 focus:ring-black focus:border-black outline-none transition-all appearance-none" value={formData.category} onChange={handleChange}>
                                        <option value="General">General</option>
                                        <option value="Student">Student (50% Off)</option>
                                    </select>
                                    <ChevronRight className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 rotate-90" />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-8 mt-8 border-t border-gray-100">
                            <div>
                                <p className="text-sm text-gray-500 font-medium">Total Amount</p>
                                <p className="text-3xl font-bold text-gray-900">₹{getPrice()}</p>
                            </div>
                            <button type="submit" disabled={isSubmitting} className="bg-black text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-800 hover:shadow-lg transition-all duration-200 flex items-center disabled:opacity-70">
                                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                Continue to Pay
                            </button>
                        </div>
                    </form>
                )}

                {step === 2 && paymentStatus === 'idle' && (
                    <div className="flex flex-col md:flex-row min-h-[500px] bg-white">
                        {/* Order Summary Sidebar */}
                        <div className="w-full md:w-1/3 bg-gray-50 border-r border-gray-100 p-8 flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Order Summary</h3>
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                                        <Ticket className="w-6 h-6 text-gray-700" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{formData.duration} Pass</p>
                                        <p className="text-xs text-gray-500">{formData.route}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-6 border-t border-gray-200">
                                <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{getPrice()}</span>
                                </div>
                                <div className="flex justify-between items-center text-xl font-bold text-gray-900 mt-4 pt-4 border-t border-gray-200">
                                    <span>Total</span>
                                    <span>₹{getPrice()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Selection */}
                        <div className="w-full md:w-2/3 p-8 sm:p-10">
                            <h3 className="text-lg font-bold text-gray-900 mb-6">Select Payment Method</h3>
                            
                            <div className="space-y-4 mb-8">
                                {/* UPI Option */}
                                <label className={`flex items-start p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${paymentMethod === 'upi' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <input type="radio" name="paymentMethod" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="mt-1 w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" />
                                    <div className="ml-3 flex-1">
                                        <div className="flex justify-between">
                                            <span className="block text-sm font-bold text-gray-900">UPI Apps</span>
                                            <div className="flex space-x-1">
                                                <Smartphone className="w-5 h-5 text-gray-400" />
                                            </div>
                                        </div>
                                        <span className="block text-sm text-gray-500 mt-1">Google Pay, PhonePe, Paytm, etc.</span>
                                        
                                        {/* UPI Expanded Content */}
                                        {paymentMethod === 'upi' && (
                                            <div className="mt-4 pt-4 border-t border-blue-200/50">
                                                <div className="grid grid-cols-3 gap-3">
                                                    <div onClick={() => setUpiApp('gpay')} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${upiApp === 'gpay' ? 'border-blue-600 bg-white shadow-sm' : 'border-gray-200 bg-white/50 hover:bg-white'}`}>
                                                        <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="GPay" className="h-5 object-contain mb-1" />
                                                    </div>
                                                    <div onClick={() => setUpiApp('phonepe')} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${upiApp === 'phonepe' ? 'border-blue-600 bg-white shadow-sm' : 'border-gray-200 bg-white/50 hover:bg-white'}`}>
                                                        <img src="https://download.logo.wine/logo/PhonePe/PhonePe-Logo.wine.png" alt="PhonePe" className="h-5 object-contain mb-1" />
                                                    </div>
                                                    <div onClick={() => setUpiApp('paytm')} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${upiApp === 'paytm' ? 'border-blue-600 bg-white shadow-sm' : 'border-gray-200 bg-white/50 hover:bg-white'}`}>
                                                        <span className="text-xs font-bold text-blue-900 tracking-wider">Paytm</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </label>

                                {/* Card Option */}
                                <label className={`flex items-start p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${paymentMethod === 'card' ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                                    <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="mt-1 w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" />
                                    <div className="ml-3 flex-1">
                                        <div className="flex justify-between">
                                            <span className="block text-sm font-bold text-gray-900">Credit / Debit Card</span>
                                            <div className="flex space-x-1">
                                                <CreditCard className="w-5 h-5 text-gray-400" />
                                            </div>
                                        </div>
                                        <span className="block text-sm text-gray-500 mt-1">Visa, MasterCard, RuPay</span>

                                        {/* Card Expanded Content */}
                                        {paymentMethod === 'card' && (
                                            <div className="mt-4 pt-4 border-t border-blue-200/50 space-y-4">
                                                <div>
                                                    <input type="text" placeholder="Card Number" className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-2.5 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder-gray-400 font-mono text-sm" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <input type="text" placeholder="MM/YY" className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-2.5 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder-gray-400 font-mono text-sm" />
                                                    <input type="password" placeholder="CVV" maxLength="4" className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-2.5 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder-gray-400 font-mono text-sm" />
                                                </div>
                                                <div>
                                                    <input type="text" placeholder="Cardholder Name" className="w-full bg-white border border-gray-300 text-gray-900 px-4 py-2.5 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder-gray-400 text-sm" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </label>
                            </div>

                            <button 
                                onClick={simulatePaymentFlow} 
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all duration-200 flex items-center justify-center group"
                            >
                                <ShieldCheck className="w-5 h-5 mr-2 opacity-70 group-hover:opacity-100 transition-opacity" />
                                Pay ₹{getPrice()} Securely
                            </button>
                            <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center">
                                Secured by Modern 256-bit Encryption
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApplyPass;
