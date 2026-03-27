import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    PieChart, Pie, Cell, BarChart, Bar, Legend 
} from 'recharts';
import { 
    TrendingUp, ShoppingBag, Package, DollarSign, 
    ArrowUpRight, ArrowDownRight, Activity 
} from 'lucide-react';

const COLORS = ['#ef4444', '#f97316', '#3b82f6', '#10b981', '#6366f1'];

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('adminToken');
                const res = await axios.get('http://localhost:5000/api/orders/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(res.data);
            } catch (err) {
                console.error('Lỗi lấy thống kê:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64 font-black italic uppercase animate-pulse">Đang tải dữ liệu thống kê...</div>;
    if (!stats) return <div className="text-red-500 font-black italic uppercase">Không thể tải dữ liệu thống kê</div>;

    // Chuẩn bị dữ liệu cho biểu đồ Doanh thu (LineChart)
    const revenueData = stats.monthlyRevenue.map((item: any) => ({
        name: `Tháng ${item._id.month}/${item._id.year}`,
        revenue: item.revenue
    }));

    // Chuẩn bị dữ liệu cho biểu đồ Trạng thái (PieChart)
    const statusData = stats.ordersByStatus.map((item: any) => ({
        name: item._id,
        value: item.count
    }));

    // Chuẩn bị dữ liệu cho biểu đồ Top sản phẩm (BarChart)
    const topProductsData = stats.topProducts.map((item: any) => ({
        name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
        sold: item.totalSold
    }));

    return (
        <div className="animate-in fade-in duration-700">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-10 border-l-8 border-primary pl-6">Thống kê <span className="text-primary">Hệ thống</span></h2>

            {/* Overall Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div>
                        <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Tổng doanh thu</h3>
                        <p className="text-3xl font-black italic text-secondary">{stats.overall.totalRevenue.toLocaleString('vi-VN')} <span className="text-xs text-gray-300">VND</span></p>
                    </div>
                    <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform"><DollarSign size={24} /></div>
                </div>
                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div>
                        <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Đơn hàng mới</h3>
                        <p className="text-3xl font-black italic text-green-500">{stats.overall.totalOrders} <span className="text-xs text-gray-300">ĐƠN</span></p>
                    </div>
                    <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform"><ShoppingBag size={24} /></div>
                </div>
                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div>
                        <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Tổng sản phẩm</h3>
                        <p className="text-3xl font-black italic text-blue-500">{stats.overall.totalProducts} <span className="text-xs text-gray-300">XE</span></p>
                    </div>
                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform"><Package size={24} /></div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
                {/* Revenue Line Chart */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] italic text-secondary flex items-center gap-3"><TrendingUp size={18} className="text-primary" /> Xu hướng doanh thu</h3>
                        <span className="text-[10px] font-bold text-gray-400 uppercase bg-gray-50 px-3 py-1 rounded-full">6 tháng qua</span>
                    </div>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '1.5rem' }}
                                    itemStyle={{ fontWeight: 'black', textTransform: 'uppercase', fontSize: '10px' }}
                                />
                                <Line type="monotone" dataKey="revenue" stroke="#ef4444" strokeWidth={4} dot={{ r: 6, strokeWidth: 4, fill: '#fff' }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Pie Chart */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] italic text-secondary flex items-center gap-3"><Activity size={18} className="text-primary" /> Trạng thái đơn hàng</h3>
                    </div>
                    <div className="h-80 w-full flex flex-col md:flex-row items-center">
                        <div className="w-full md:w-1/2 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {statusData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-full md:w-1/2 flex flex-col gap-4">
                            {statusData.map((item: any, index: number) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">{item.name}</span>
                                    </div>
                                    <span className="font-black italic text-secondary">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Products Bar Chart */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm mb-12">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] italic text-secondary flex items-center gap-3"><Package size={18} className="text-primary" /> Top 5 xe bán chạy nhất</h3>
                    <div className="flex items-center gap-4">
                         <div className="flex items-center gap-2 text-[10px] font-bold text-green-500 uppercase tracking-widest"><ArrowUpRight size={14} /> Tăng trưởng ổn định</div>
                    </div>
                </div>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topProductsData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }} />
                            <Bar dataKey="sold" fill="#111827" radius={[10, 10, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
