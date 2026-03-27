import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
    ChevronRight, ArrowRight, ShieldCheck, 
    CreditCard, Truck, User, Phone, 
    Mail, MapPin, Notebook
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const Checkout: React.FC = () => {
    const { cart, getCartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        customerName: '',
        phoneNumber: '',
        email: '',
        address: '',
        note: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    if (cart.length === 0) {
        navigate('/cart');
        return null;
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePreSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowConfirmModal(true);
    };

    const showToast = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        if (type === 'success') {
            // Nếu thành công thì để lâu hơn một chút để khách kịp đọc rồi mới chuyển trang
            setTimeout(() => setNotification(null), 3000);
        } else {
            setTimeout(() => setNotification(null), 5000);
        }
    };

    const handleFinalSubmit = async () => {
        setLoading(true);
        setError('');
        setShowConfirmModal(false);

        try {
            const orderData = {
                ...formData,
                items: cart.map(item => ({
                    product: item._id,
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price
                })),
                totalAmount: getCartTotal()
            };

            const res = await axios.post('http://localhost:5000/api/orders', orderData);
            
            if (res.status === 201) {
                showToast('success', 'ĐẶT HÀNG THÀNH CÔNG! ĐANG CHUYỂN HƯỚNG...');
                
                // Đợi 2 giây để khách thấy thông báo rồi mới clear và chuyển trang
                setTimeout(() => {
                    clearCart();
                    navigate('/order-success', { state: { order: res.data } });
                }, 2000);
            }
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'LỖI HỆ THỐNG! VUI LÒNG THỬ LẠI SAU.';
            showToast('error', errorMsg);
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#FCFCFC] min-h-screen pb-32 font-sans relative">
            {/* Toast Notification System */}
            {notification && (
                <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-10 duration-500">
                    <div className={`px-12 py-6 rounded-[2rem] shadow-2xl flex items-center gap-6 border-4 border-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-primary'}`}>
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white backdrop-blur-md">
                            {notification.type === 'success' ? <ShieldCheck size={28} /> : <CreditCard size={28} />}
                        </div>
                        <div className="text-white">
                            <h4 className="font-black italic uppercase tracking-tighter text-xl leading-none">
                                {notification.type === 'success' ? 'Tuyệt vời!' : 'Rất tiếc!'}
                            </h4>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] mt-1 opacity-80">{notification.message}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="container mx-auto px-4">
                <form onSubmit={handlePreSubmit} className="flex flex-col lg:flex-row gap-16">
                    {/* Left: Shipping Info */}
                    <div className="flex-grow space-y-8">
                        <div className="flex items-center justify-between border-l-8 border-primary pl-8 mb-12">
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-secondary">
                                Thông tin <span className="text-primary">Giao hàng</span>
                            </h1>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-600 p-6 rounded-3xl text-xs font-black uppercase tracking-widest border border-red-100 mb-8">
                                {error}
                            </div>
                        )}

                        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-50 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                                        <User size={14} className="text-primary" /> Họ và tên khách hàng *
                                    </label>
                                    <input 
                                        type="text" 
                                        name="customerName"
                                        value={formData.customerName}
                                        onChange={handleChange}
                                        required
                                        placeholder="VD: Nguyễn Văn A"
                                        className="w-full px-8 py-5 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold italic"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                                        <Phone size={14} className="text-primary" /> Số điện thoại *
                                    </label>
                                    <input 
                                        type="tel" 
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        required
                                        placeholder="VD: 0912345678"
                                        className="w-full px-8 py-5 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold italic"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                                    <Mail size={14} className="text-primary" /> Địa chỉ Email (Không bắt buộc)
                                </label>
                                <input 
                                    type="email" 
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="VD: customer@gmail.com"
                                    className="w-full px-8 py-5 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold italic"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                                    <MapPin size={14} className="text-primary" /> Địa chỉ nhận xe *
                                </label>
                                <input 
                                    type="text" 
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                                    className="w-full px-8 py-5 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold italic"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                                    <Notebook size={14} className="text-primary" /> Ghi chú đơn hàng
                                </label>
                                <textarea 
                                    name="note"
                                    value={formData.note}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Yêu cầu đặc biệt về thời gian giao hàng, màu sắc, phụ kiện..."
                                    className="w-full px-8 py-5 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold italic resize-none"
                                />
                            </div>
                        </div>

                        {/* Payment Method Notice */}
                        <div className="bg-primary/5 rounded-[2.5rem] p-10 border-2 border-primary/10">
                            <h3 className="text-lg font-black italic uppercase tracking-tighter text-secondary mb-6 flex items-center gap-3">
                                <CreditCard size={24} className="text-primary" /> Phương thức thanh toán
                            </h3>
                            <div className="flex items-start gap-6 bg-white p-6 rounded-3xl shadow-sm border-2 border-primary">
                                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shrink-0">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-sm uppercase italic text-secondary mb-1">Thanh toán khi nhận xe (COD)</h4>
                                    <p className="text-[11px] text-gray-400 font-bold leading-relaxed">
                                        Nhân viên sẽ liên hệ xác nhận đơn hàng và tư vấn thủ tục giao xe tận nơi cho bạn. Bạn sẽ thanh toán khi nhận xe và kiểm tra đầy đủ giấy tờ.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Order Summary */}
                    <aside className="lg:w-[450px] shrink-0">
                        <div className="bg-secondary rounded-[3rem] p-10 text-white shadow-2xl shadow-gray-200 sticky top-32 border-4 border-white">
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-10 flex items-center justify-between">
                                Đơn hàng của bạn <span className="w-12 h-[2px] bg-primary"></span>
                            </h2>

                            <div className="max-h-[300px] overflow-y-auto pr-4 mb-8 space-y-6 custom-scrollbar">
                                {cart.map(item => (
                                    <div key={item._id} className="flex gap-4 items-center">
                                        <div className="w-16 h-12 bg-white/10 rounded-xl overflow-hidden shrink-0">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-grow">
                                            <h4 className="text-[11px] font-black italic uppercase tracking-tight line-clamp-1">{item.name}</h4>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-[9px] font-bold text-gray-400">x{item.quantity}</span>
                                                <span className="text-[11px] font-black text-primary italic">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-6 mb-10 pb-10 border-b border-white/10 font-bold text-sm tracking-widest uppercase text-gray-400">
                                <div className="flex justify-between">
                                    <span>Tạm tính:</span>
                                    <span className="text-white">{getCartTotal().toLocaleString('vi-VN')}đ</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Vận chuyển:</span>
                                    <span className="text-green-400">Miễn phí</span>
                                </div>
                                <div className="flex justify-between items-center pt-6 mt-6 border-t border-white/10">
                                    <span className="text-white font-black italic">TỔNG THANH TOÁN:</span>
                                    <span className="text-3xl font-black text-primary italic tracking-tighter">{getCartTotal().toLocaleString('vi-VN')}đ</span>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-primary text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] italic flex items-center justify-center gap-3 hover:bg-white hover:text-primary transition-all shadow-xl shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Đang xử lý...' : (
                                    <>Kiểm tra đơn hàng <ArrowRight size={18} /></>
                                )}
                            </button>

                            <div className="mt-10 grid grid-cols-2 gap-4">
                                <div className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/10">
                                    <ShieldCheck size={20} className="text-primary" />
                                    <span className="text-[8px] font-black uppercase tracking-widest text-center">Bảo mật thông tin</span>
                                </div>
                                <div className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/10">
                                    <Truck size={20} className="text-primary" />
                                    <span className="text-[8px] font-black uppercase tracking-widest text-center">Giao xe toàn quốc</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </form>
            </div>

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-secondary/80 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)}></div>
                    <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in duration-300">
                        <div className="bg-primary p-8 text-center text-white">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Xác nhận đặt hàng</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Vui lòng kiểm tra kỹ thông tin trước khi hoàn tất</p>
                        </div>
                        
                        <div className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-100 pb-8">
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2"><User size={14} className="text-primary"/> Người nhận xe</h4>
                                    <div>
                                        <p className="font-black text-secondary italic uppercase">{formData.customerName}</p>
                                        <p className="text-sm font-bold text-gray-500 mt-1">{formData.phoneNumber}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2"><MapPin size={14} className="text-primary"/> Địa chỉ nhận</h4>
                                    <p className="text-xs font-bold text-secondary leading-relaxed italic">{formData.address}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Danh sách siêu phẩm ({cart.length})</h4>
                                <div className="max-h-[150px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                                    {cart.map(item => (
                                        <div key={item._id} className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                                            <span className="text-[11px] font-black uppercase italic truncate max-w-[250px]">{item.name}</span>
                                            <span className="text-[11px] font-black text-primary italic">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-secondary/5 rounded-3xl p-6 flex justify-between items-center border-2 border-primary/10">
                                <span className="text-[11px] font-black uppercase tracking-widest text-secondary">TỔNG THANH TOÁN:</span>
                                <span className="text-3xl font-black text-primary italic tracking-tighter">{getCartTotal().toLocaleString('vi-VN')}đ</span>
                            </div>

                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setShowConfirmModal(false)}
                                    className="flex-grow py-5 rounded-2xl border-2 border-gray-100 text-gray-400 font-black uppercase text-[10px] tracking-widest hover:bg-gray-50 transition-all"
                                >
                                    Quay lại sửa
                                </button>
                                <button 
                                    onClick={handleFinalSubmit}
                                    className="flex-[2] py-5 rounded-2xl bg-primary text-white font-black uppercase italic tracking-[0.2em] hover:shadow-xl hover:shadow-red-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                                >
                                    Xác nhận & Đặt hàng ngay <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Checkout;
