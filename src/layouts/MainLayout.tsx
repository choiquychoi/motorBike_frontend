import React, { useState, useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ShoppingCart, Phone, MapPin, Search, Menu } from 'lucide-react';
import axios from 'axios';
import { useCart } from '../context/CartContext';

const MainLayout: React.FC = () => {
    const { getCartCount } = useCart();
    const [contact, setContact] = useState<any>(null);
    const [categories, setCategories] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const contactRes = await axios.get('http://localhost:5000/api/contact');
                setContact(contactRes.data);
                
                const catRes = await axios.get('http://localhost:5000/api/categories?limit=100');
                setCategories(catRes.data.categories || []);
            } catch (err) {
                console.error('Lỗi lấy dữ liệu Header:', err);
            }
        };
        fetchData();
    }, []);

    const parentCategories = categories.filter(cat => !cat.parent);
    const getSubCategories = (parentId: string) => {
        return categories.filter(cat => cat.parent && cat.parent._id === parentId);
    };

    return (
        <div className="flex flex-col min-h-screen font-sans">
            {/* Top Header */}
            <div className="bg-primary text-white py-2 text-[11px] font-bold uppercase tracking-widest">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <div className="flex gap-6">
                        <span className="flex items-center gap-2"><Phone size={14}/> {contact?.phone || '0123.456.789'}</span>
                        <span className="flex items-center gap-2 hidden md:flex"><MapPin size={14}/> {contact?.address || 'Hệ thống Showroom Motorbike'}</span>
                    </div>
                    <div className="flex gap-4 italic hidden lg:block">
                        {contact?.shopName || 'MOTORBIKE SHOP'} - ĐẲNG CẤP XE MÁY CHÍNH HÃNG
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <header className="sticky top-0 bg-white/95 backdrop-blur-md shadow-sm z-50 border-b border-gray-100">
                <div className="container mx-auto px-4 py-0 flex justify-between items-center h-20">
                    <Link to="/" className="text-3xl font-black text-secondary italic tracking-tighter">
                        MOTORBIKE<span className="text-primary font-black">SHOP</span>
                    </Link>

                    {/* Desktop Menu */}
                    <nav className="hidden lg:flex gap-8 font-bold uppercase text-[12px] h-full items-center">
                        {parentCategories.map((parent) => {
                            const subs = getSubCategories(parent._id);
                            return (
                                <div key={parent._id} className="relative group h-full flex items-center">
                                    <Link 
                                        to={`/category/${parent.slug}`} 
                                        className="hover:text-primary py-6 flex items-center gap-1 transition-colors uppercase tracking-widest"
                                    >
                                        {parent.name}
                                    </Link>
                                    
                                    {subs.length > 0 && (
                                        <div className="absolute top-full left-0 min-w-[220px] bg-white shadow-2xl border-t-4 border-primary opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-300 z-50 py-4 rounded-b-2xl transform translate-y-4 group-hover:translate-y-0">
                                            {subs.map((sub) => (
                                                <Link 
                                                    key={sub._id} 
                                                    to={`/category/${sub.slug}`} 
                                                    className="block px-8 py-3 hover:bg-gray-50 hover:text-primary text-[10px] font-black border-b border-gray-50 last:border-0 uppercase tracking-widest"
                                                >
                                                    {sub.name}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        <Link to="/news" className="hover:text-primary py-6 uppercase tracking-widest">Tin Tức</Link>
                        <Link to="/contact" className="hover:text-primary py-6 uppercase tracking-widest">Liên Hệ</Link>
                    </nav>

                    <div className="flex items-center gap-6">
                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors hidden md:block">
                            <Search size={20} className="text-secondary" />
                        </button>
                        <Link to="/cart" className="relative p-2 group bg-gray-50 hover:bg-primary rounded-2xl transition-all duration-500">
                            <ShoppingCart size={22} className="text-secondary group-hover:text-white transition-colors" />
                            {getCartCount() > 0 && (
                                <span className="absolute -top-2 -right-2 bg-primary group-hover:bg-secondary text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg animate-bounce border-2 border-white transition-colors">
                                    {getCartCount()}
                                </span>
                            )}
                        </Link>
                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors lg:hidden">
                            <Menu size={24} />
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-grow">
                <Outlet />
            </main>

            <footer className="bg-secondary text-white py-20 mt-auto border-t-4 border-primary">
                <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-16">
                    <div>
                        <h3 className="text-2xl font-black text-primary mb-8 italic tracking-tighter uppercase">{contact?.shopName || 'MOTORBIKE SHOP'}</h3>
                        <p className="text-gray-400 text-sm font-medium leading-relaxed">Hệ thống phân phối xe máy chính hãng hàng đầu Việt Nam. Cam kết chất lượng dịch vụ và giá cả tốt nhất thị trường.</p>
                    </div>
                    <div>
                        <h4 className="font-black mb-8 uppercase tracking-widest text-[11px] text-gray-200 border-b border-gray-800 pb-2">Hỗ Trợ Mua Hàng</h4>
                        <ul className="text-gray-400 text-[11px] space-y-4 font-black uppercase tracking-widest">
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Chính sách bảo hành</li>
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Mua xe trả góp 0%</li>
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Dịch vụ cứu hộ 24/7</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-black mb-8 uppercase tracking-widest text-[11px] text-gray-200 border-b border-gray-800 pb-2">Liên Kết Nhanh</h4>
                        <ul className="text-gray-400 text-[11px] space-y-4 font-black uppercase tracking-widest">
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Giới thiệu công ty</li>
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Tuyển dụng nhân tài</li>
                            <li className="hover:text-primary cursor-pointer transition-colors flex items-center gap-2"><ArrowRight size={12}/> Liên hệ hợp tác</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-black mb-8 uppercase tracking-widest text-[11px] text-gray-200 border-b border-gray-800 pb-2">Showroom Chính</h4>
                        <p className="text-gray-400 text-[11px] mb-4 font-black uppercase tracking-widest flex items-center gap-3"><MapPin size={16} className="text-primary"/> {contact?.address || 'Hệ thống Motorbike Shop'}</p>
                        <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest flex items-center gap-3"><Phone size={16} className="text-primary"/> Hotline: {contact?.phone || '0123.456.789'}</p>
                    </div>
                </div>
                <div className="container mx-auto px-4 mt-20 pt-8 border-t border-gray-800 text-center text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">
                    &copy; 2026 Motorbike Shop. Developed with passion by LAM.
                </div>
            </footer>
        </div>
    );
};

const ArrowRight: React.FC<{size?: number}> = ({size = 16}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);

export default MainLayout;
