import React from 'react';
import { Link } from 'react-router-dom';
import { 
    Trash2, Plus, Minus, ShoppingBag, 
    ArrowRight, ChevronRight, Bike, AlertCircle,
    ShieldCheck, Truck, Headset
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart: React.FC = () => {
    const { cart, updateQuantity, removeFromCart, getCartTotal, getCartCount } = useCart();

    if (cart.length === 0) {
        return (
            <div className="min-h-[70vh] bg-[#FCFCFC] flex flex-col items-center justify-center font-sans px-4">
                <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-8 text-gray-200 shadow-inner">
                    <ShoppingBag size={48} />
                </div>
                <h2 className="text-3xl font-black text-secondary italic uppercase tracking-tighter mb-4">Giỏ hàng đang trống</h2>
                <p className="text-gray-400 font-bold text-center max-w-md mb-10 uppercase tracking-widest text-[10px]">Hãy khám phá những siêu phẩm xe máy mới nhất và chọn cho mình người bạn đồng hành ưng ý nhất.</p>
                <Link to="/category/xe-ga" className="bg-primary text-white px-12 py-5 rounded-2xl font-black uppercase tracking-[0.2em] italic hover:bg-secondary transition-all shadow-2xl">
                    Tiếp tục mua sắm
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-[#FCFCFC] min-h-screen pb-32 font-sans">
            {/* Breadcrumb */}
            <div className="bg-white border-b border-gray-100 py-6 mb-16">
                <div className="container mx-auto px-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                    <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
                    <ChevronRight size={12} />
                    <span className="text-secondary italic">Giỏ hàng của bạn</span>
                </div>
            </div>

            <div className="container mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Left: Cart Items */}
                    <div className="flex-grow space-y-8">
                        <div className="flex items-center justify-between border-l-8 border-primary pl-8 mb-12">
                            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-secondary">
                                Danh sách <span className="text-primary">Đặt hàng</span>
                            </h1>
                            <span className="bg-secondary text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest">{getCartCount()} Sản phẩm</span>
                        </div>

                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-50 overflow-hidden">
                            <div className="divide-y divide-gray-50">
                                {cart.map((item) => (
                                    <div key={item._id} className="p-8 group hover:bg-gray-50/50 transition-colors">
                                        <div className="flex flex-col md:flex-row items-center gap-10">
                                            {/* Product Image */}
                                            <div className="w-40 h-30 bg-gray-100 rounded-2xl overflow-hidden shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-500">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>

                                            {/* Product Info */}
                                            <div className="flex-grow text-center md:text-left">
                                                <Link to={`/product/${item.slug}`} className="block mb-2">
                                                    <h3 className="font-black text-secondary group-hover:text-primary transition-colors text-xl italic uppercase tracking-tight line-clamp-1">{item.name}</h3>
                                                </Link>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{item.categoryName}</p>
                                                <div className="font-black text-primary text-2xl italic tracking-tighter">
                                                    {item.price.toLocaleString('vi-VN')}đ
                                                </div>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center bg-white rounded-2xl p-2 border-2 border-gray-100 shadow-sm">
                                                <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-10 h-10 flex items-center justify-center text-secondary hover:text-primary transition-colors"><Minus size={16} strokeWidth={3} /></button>
                                                <span className="w-12 text-center font-black text-lg">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-10 h-10 flex items-center justify-center text-secondary hover:text-primary transition-colors"><Plus size={16} strokeWidth={3} /></button>
                                            </div>

                                            {/* Subtotal & Delete */}
                                            <div className="text-right min-w-[150px]">
                                                <div className="font-black text-secondary text-xl italic tracking-tighter mb-4">
                                                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                                </div>
                                                <button onClick={() => removeFromCart(item._id)} className="text-[10px] font-black uppercase text-gray-300 hover:text-red-500 tracking-widest flex items-center gap-2 ml-auto">
                                                    <Trash2 size={14} /> Xoá khỏi giỏ
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Extra Trust Info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
                            <div className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                <ShieldCheck className="text-primary" size={32} />
                                <div>
                                    <h4 className="font-black text-[10px] uppercase tracking-widest text-secondary">Thanh toán an toàn</h4>
                                    <p className="text-[10px] text-gray-400 font-bold italic">Bảo mật thông tin 100%</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                <Truck className="text-primary" size={32} />
                                <div>
                                    <h4 className="font-black text-[10px] uppercase tracking-widest text-secondary">Giao xe tận nơi</h4>
                                    <p className="text-[10px] text-gray-400 font-bold italic">Hỗ trợ giao xe toàn quốc</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                <Headset className="text-primary" size={32} />
                                <div>
                                    <h4 className="font-black text-[10px] uppercase tracking-widest text-secondary">Hỗ trợ 24/7</h4>
                                    <p className="text-[10px] text-gray-400 font-bold italic">Đội ngũ chuyên gia tư vấn</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Order Summary */}
                    <aside className="lg:w-[400px] shrink-0">
                        <div className="bg-secondary rounded-[3rem] p-10 text-white shadow-2xl shadow-gray-200 sticky top-32 border-4 border-white">
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-10 flex items-center justify-between">
                                Tổng cộng <span className="w-12 h-[2px] bg-primary"></span>
                            </h2>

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
                                    <span className="text-white font-black italic">THÀNH TIỀN:</span>
                                    <span className="text-3xl font-black text-primary italic tracking-tighter">{getCartTotal().toLocaleString('vi-VN')}đ</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Link to="/checkout" className="w-full bg-primary text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] italic flex items-center justify-center gap-3 hover:bg-white hover:text-primary transition-all shadow-xl shadow-red-500/20">
                                    Tiến hành đặt hàng <ArrowRight size={18} />
                                </Link>
                                <Link to="/category/xe-ga" className="w-full border-2 border-white/20 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] italic flex items-center justify-center gap-3 hover:bg-white/10 transition-all text-[10px]">
                                    Tiếp tục mua thêm
                                </Link>
                            </div>

                            <p className="mt-8 text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] text-center leading-relaxed italic">
                                * Bằng việc đặt hàng, bạn đã đồng ý với các điều khoản mua sắm tại Motorbike Shop.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default Cart;
