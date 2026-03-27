import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, ShoppingBag, Phone, MapPin } from 'lucide-react';

const OrderSuccess: React.FC = () => {
    const location = useLocation();
    const order = location.state?.order;

    if (!order) {
        return <Navigate to="/" />;
    }

    return (
        <div className="bg-[#FCFCFC] min-h-screen py-32 font-sans">
            <div className="container mx-auto px-4 flex justify-center">
                <div className="max-w-3xl w-full">
                    <div className="bg-white rounded-[3rem] shadow-2xl shadow-gray-200 border border-gray-50 overflow-hidden">
                        {/* Header Success */}
                        <div className="bg-green-500 p-12 text-center text-white relative overflow-hidden">
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-6 backdrop-blur-sm">
                                    <CheckCircle size={48} />
                                </div>
                                <h1 className="text-4xl font-black italic uppercase tracking-tighter mb-2">Đặt hàng thành công!</h1>
                                <p className="text-white/80 font-bold uppercase tracking-widest text-[10px]">Cảm ơn bạn đã tin tưởng lựa chọn Motorbike Shop</p>
                            </div>
                            {/* Decorative elements */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black/10 rounded-full blur-3xl"></div>
                        </div>

                        <div className="p-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                                <div>
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 flex items-center gap-2">
                                        <Package size={14} className="text-primary" /> Thông tin đơn hàng
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-bold text-gray-400 italic">Mã đơn hàng:</span>
                                            <span className="text-sm font-black text-secondary uppercase tracking-widest">{order.orderNumber}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-bold text-gray-400 italic">Trạng thái:</span>
                                            <span className="bg-yellow-100 text-yellow-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Đang chờ xác nhận</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                                            <span className="text-sm font-bold text-gray-400 italic">Tổng thanh toán:</span>
                                            <span className="text-xl font-black text-primary italic tracking-tighter">{order.totalAmount.toLocaleString('vi-VN')}đ</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 flex items-center gap-2">
                                        <MapPin size={14} className="text-primary" /> Thông tin giao nhận
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-sm font-black text-secondary italic mb-1 uppercase tracking-tight">{order.customerName}</p>
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <Phone size={12} />
                                                <span className="text-xs font-bold">{order.phoneNumber}</span>
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-gray-50">
                                            <p className="text-xs text-gray-400 font-bold leading-relaxed">{order.address}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-3xl p-8 mb-12 border border-dashed border-gray-200">
                                <p className="text-xs text-gray-500 font-bold leading-relaxed italic text-center">
                                    Hệ thống đang xử lý đơn hàng của bạn. Đội ngũ tư vấn của <span className="text-secondary font-black">Motorbike Shop</span> sẽ liên hệ trực tiếp qua số điện thoại <span className="text-primary font-black">{order.phoneNumber}</span> trong vòng 15-30 phút để xác nhận và tư vấn thủ tục giao xe.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link to="/" className="flex-grow bg-secondary text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] italic flex items-center justify-center gap-3 hover:bg-black transition-all">
                                    <ShoppingBag size={18} /> Tiếp tục mua sắm
                                </Link>
                                <Link to="/products" className="sm:w-1/3 border-2 border-gray-100 text-gray-400 py-5 rounded-2xl font-black uppercase tracking-[0.2em] italic flex items-center justify-center gap-3 hover:bg-gray-50 transition-all text-[10px]">
                                    Xem thêm xe <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccess;
