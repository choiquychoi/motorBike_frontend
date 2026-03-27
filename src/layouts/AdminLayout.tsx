import React, { useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Bike, ListTree, ClipboardList, Info, LogOut, FileText } from 'lucide-react';

const AdminLayout: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/admin/login');
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    };

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            {/* Admin Sidebar */}
            <aside className="w-72 bg-secondary text-white sticky top-0 h-screen shadow-2xl z-20 overflow-y-auto">
                <div className="p-8 border-b border-gray-800">
                    <h2 className="text-2xl font-black text-primary italic tracking-tighter uppercase">ADMIN PANEL</h2>
                    <p className="text-[10px] text-gray-500 uppercase tracking-[0.3em] mt-2 font-bold">Motorbike System v1.0</p>
                </div>
                <nav className="mt-8 space-y-1">
                    <Link to="/admin" className="admin-sidebar-item">
                        <LayoutDashboard size={22} className="text-primary" /> Dashboard
                    </Link>
                    <Link to="/admin/products" className="admin-sidebar-item">
                        <Bike size={22} /> Quản lý xe
                    </Link>
                    <Link to="/admin/categories" className="admin-sidebar-item">
                        <ListTree size={22} /> Danh mục
                    </Link>
                    <Link to="/admin/orders" className="admin-sidebar-item">
                        <ClipboardList size={22} /> Đơn hàng
                    </Link>
                    <Link to="/admin/news" className="admin-sidebar-item">
                        <FileText size={22} /> Quản lý tin tức
                    </Link>
                    <div className="px-8 pt-8 pb-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Cấu hình hệ thống</div>
                    <Link to="/admin/contact" className="admin-sidebar-item">
                        <Info size={22} /> Thông tin Shop
                    </Link>
                    <button onClick={handleLogout} className="admin-sidebar-item w-full text-left text-red-400 hover:bg-red-900/20 mt-10">
                        <LogOut size={22} /> Đăng xuất
                    </button>
                </nav>
            </aside>

            {/* Admin Content Area */}
            <div className="flex-grow flex flex-col">
                <header className="bg-white shadow-sm h-20 flex items-center px-10 justify-between border-b border-gray-100 sticky top-0 z-10">
                    <h1 className="font-bold text-gray-800 uppercase tracking-widest text-xs border-l-4 border-primary pl-4">Hệ thống quản trị trung tâm</h1>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-gray-800 leading-none">Administrator</p>
                            <p className="text-[10px] font-bold text-green-500 uppercase mt-1">Online</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black shadow-lg shadow-red-500/20">A</div>
                    </div>
                </header>
                <main className="p-10 bg-gray-50 flex-grow">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
