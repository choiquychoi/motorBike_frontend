import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Package, Search, Filter, Eye, 
    CheckCircle, Truck, XCircle, Trash2,
    Calendar, User, Phone, MapPin, ChevronDown
} from 'lucide-react';

const AdminOrders: React.FC = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    const token = localStorage.getItem('adminToken');

    const fetchOrders = async () => {
        setLoading(true);
        console.log('Đang gọi API lấy đơn hàng với Token:', token?.substring(0, 10) + '...');
        try {
            const res = await axios.get('http://localhost:5000/api/orders', {
                params: {
                    status: filterStatus,
                    search: searchTerm,
                    page: currentPage,
                    limit: 10
                },
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Dữ liệu Backend trả về:', res.data);

            // Đảm bảo dữ liệu trả về đúng cấu trúc mảng
            if (res.data && res.data.orders) {
                setOrders(res.data.orders);
                setTotalPages(res.data.totalPages || 1);
            } else {
                console.warn('Cấu trúc dữ liệu không đúng mong đợi:', res.data);
                setOrders([]);
            }
            setLoading(false);
        } catch (err: any) {
            console.error('LỖI API ĐƠN HÀNG:', err);
            
            // Nếu lỗi 401 (Unauthorized) thì có thể token hết hạn, yêu cầu login lại
            if (err.response?.status === 401) {
                console.error('Token hết hạn hoặc không hợp lệ. Đang chuyển về trang login...');
                localStorage.removeItem('adminToken');
                const navigate = useNavigate(); // Lưu ý: Cần đảm bảo useNavigate khả dụng ở đây
                window.location.href = '/admin/login'; 
            }
            
            setOrders([]); 
            setLoading(false);
        }
    };

    useEffect(() => {
        setCurrentPage(1); // Reset về trang 1 khi thay đổi bộ lọc
    }, [filterStatus, searchTerm]);

    useEffect(() => {
        fetchOrders();
    }, [filterStatus, searchTerm, currentPage]);

    const updateStatus = async (orderId: string, newStatus: string) => {
        try {
            await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchOrders();
            if (selectedOrder && selectedOrder._id === orderId) {
                setSelectedOrder({ ...selectedOrder, status: newStatus });
            }
        } catch (err) {
            alert('Lỗi khi cập nhật trạng thái');
        }
    };

    const deleteOrder = async (orderId: string) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa đơn hàng này?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/orders/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchOrders();
            setSelectedOrder(null);
        } catch (err) {
            alert('Lỗi khi xóa đơn hàng');
        }
    };

    // Client-side filter removed as logic moved to Backend
    const filteredOrders = orders;

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-600';
            case 'Confirmed': return 'bg-blue-100 text-blue-600';
            case 'Shipping': return 'bg-purple-100 text-purple-600';
            case 'Delivered': return 'bg-green-100 text-green-600';
            case 'Cancelled': return 'bg-red-100 text-red-600';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'Pending': return 'Chờ xác nhận';
            case 'Confirmed': return 'Đã xác nhận';
            case 'Shipping': return 'Đang giao hàng';
            case 'Delivered': return 'Đã hoàn thành';
            case 'Cancelled': return 'Đã hủy';
            default: return status;
        }
    };

    if (loading) return <div className="p-10 text-center font-black italic uppercase tracking-widest text-gray-400">Đang tải dữ liệu...</div>;

    return (
        <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <h2 className="text-3xl font-black italic uppercase tracking-tighter border-l-8 border-primary pl-6">
                    Quản lý <span className="text-primary">Đơn hàng</span>
                </h2>
                
                <div className="flex flex-wrap gap-4 w-full md:w-auto">
                    <div className="relative flex-grow md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Tìm mã đơn, tên, sđt..."
                            className="w-full pl-12 pr-6 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:border-primary transition-all text-sm font-bold italic"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <div className="relative">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select 
                            className="pl-12 pr-10 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:border-primary transition-all text-sm font-black uppercase tracking-widest appearance-none cursor-pointer"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">Tất cả trạng thái</option>
                            <option value="Pending">Chờ xác nhận</option>
                            <option value="Confirmed">Đã xác nhận</option>
                            <option value="Shipping">Đang giao hàng</option>
                            <option value="Delivered">Đã hoàn thành</option>
                            <option value="Cancelled">Đã hủy</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Orders Table */}
                <div className="flex-grow">
                    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Đơn hàng</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Khách hàng</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Tổng tiền</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Trạng thái</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredOrders.map((order) => (
                                    <tr key={order._id} className={`hover:bg-gray-50/50 transition-colors ${selectedOrder?._id === order._id ? 'bg-primary/5' : ''}`}>
                                        <td className="p-6">
                                            <p className="font-black text-secondary uppercase tracking-widest text-xs mb-1">{order.orderNumber}</p>
                                            <p className="text-[10px] text-gray-400 font-bold flex items-center gap-1 italic">
                                                <Calendar size={10} /> {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                            </p>
                                        </td>
                                        <td className="p-6">
                                            <p className="font-black text-secondary italic text-sm">{order.customerName}</p>
                                            <div className="flex flex-col gap-0.5">
                                                <p className="text-[10px] text-gray-400 font-bold">{order.phoneNumber}</p>
                                                {order.email && <p className="text-[9px] text-primary font-medium lowercase italic">{order.email}</p>}
                                            </div>
                                        </td>
                                        <td className="p-6 font-black text-primary italic text-lg tracking-tighter">
                                            {order.totalAmount.toLocaleString('vi-VN')}đ
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <button 
                                                onClick={() => setSelectedOrder(order)}
                                                className="w-10 h-10 bg-gray-100 text-gray-400 hover:bg-secondary hover:text-white rounded-xl flex items-center justify-center transition-all ml-auto"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredOrders.length === 0 && (
                            <div className="p-20 text-center">
                                <Package className="mx-auto text-gray-100 mb-4" size={64} />
                                <p className="font-black italic uppercase tracking-widest text-gray-300">Không tìm thấy đơn hàng nào</p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-3 mt-8">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 disabled:opacity-30 hover:border-primary hover:text-primary transition-all shadow-sm"
                            >
                                <ChevronDown size={18} className="rotate-90" />
                            </button>
                            
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-10 h-10 rounded-xl font-black text-xs transition-all ${currentPage === i + 1 ? 'bg-primary text-white shadow-lg shadow-red-500/20' : 'bg-white border border-gray-100 text-gray-400 hover:bg-gray-50'}`}
                                >
                                    {i + 1}
                                </button>
                            ))}

                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 disabled:opacity-30 hover:border-primary hover:text-primary transition-all shadow-sm"
                            >
                                <ChevronDown size={18} className="-rotate-90" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Order Detail Sidebar */}
                {selectedOrder && (
                    <aside className="lg:w-[450px] shrink-0 animate-in slide-in-from-right-10 duration-500">
                        <div className="bg-secondary rounded-[2.5rem] p-10 text-white shadow-2xl sticky top-8">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h3 className="text-xl font-black italic uppercase tracking-tighter">Chi tiết <span className="text-primary">Đơn hàng</span></h3>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{selectedOrder.orderNumber}</p>
                                </div>
                                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-white font-black text-xl">×</button>
                            </div>

                            <div className="space-y-8 mb-10">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        <User className="text-primary shrink-0" size={18} />
                                        <div>
                                            <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Khách hàng</p>
                                            <p className="font-black italic uppercase">{selectedOrder.customerName}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <Phone className="text-primary shrink-0" size={18} />
                                        <div>
                                            <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Số điện thoại</p>
                                            <p className="font-bold italic">{selectedOrder.phoneNumber}</p>
                                        </div>
                                    </div>
                                    {selectedOrder.email && (
                                        <div className="flex items-start gap-4">
                                            <div className="w-[18px] flex justify-center text-primary shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Địa chỉ Email</p>
                                                <p className="text-[11px] font-bold italic lowercase text-gray-200">{selectedOrder.email}</p>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-start gap-4">
                                        <MapPin className="text-primary shrink-0" size={18} />
                                        <div>
                                            <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Địa chỉ giao hàng</p>
                                            <p className="text-xs font-bold text-gray-300 italic leading-relaxed">{selectedOrder.address}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-4">Sản phẩm đặt mua</p>
                                    <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                                        {selectedOrder.items.map((item: any, idx: number) => (
                                            <div key={idx} className="flex justify-between items-center text-xs">
                                                <div className="flex-grow">
                                                    <p className="font-black uppercase italic truncate max-w-[200px]">{item.name}</p>
                                                    <p className="text-[10px] text-gray-400">x{item.quantity}</p>
                                                </div>
                                                <p className="font-black text-primary italic">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Tổng cộng:</span>
                                        <span className="text-2xl font-black text-primary italic tracking-tighter">{selectedOrder.totalAmount.toLocaleString('vi-VN')}đ</span>
                                    </div>
                                </div>

                                {selectedOrder.note && (
                                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4">
                                        <p className="text-[8px] font-black uppercase tracking-widest text-yellow-500 mb-1">Ghi chú từ khách:</p>
                                        <p className="text-xs italic text-gray-300">{selectedOrder.note}</p>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3">
                                <p className="text-[9px] font-black uppercase tracking-widest text-center text-gray-400 mb-4">Cập nhật trạng thái đơn hàng</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => updateStatus(selectedOrder._id, 'Confirmed')}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedOrder.status === 'Confirmed' ? 'bg-blue-500 text-white' : 'bg-white/5 text-blue-400 hover:bg-blue-500/20'}`}
                                    >
                                        <CheckCircle size={14} /> Xác nhận
                                    </button>
                                    <button 
                                        onClick={() => updateStatus(selectedOrder._id, 'Shipping')}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedOrder.status === 'Shipping' ? 'bg-purple-500 text-white' : 'bg-white/5 text-purple-400 hover:bg-purple-500/20'}`}
                                    >
                                        <Truck size={14} /> Đang giao
                                    </button>
                                    <button 
                                        onClick={() => updateStatus(selectedOrder._id, 'Delivered')}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedOrder.status === 'Delivered' ? 'bg-green-500 text-white' : 'bg-white/5 text-green-400 hover:bg-green-500/20'}`}
                                    >
                                        <CheckCircle size={14} /> Hoàn thành
                                    </button>
                                    <button 
                                        onClick={() => updateStatus(selectedOrder._id, 'Cancelled')}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedOrder.status === 'Cancelled' ? 'bg-red-500 text-white' : 'bg-white/5 text-red-400 hover:bg-red-500/20'}`}
                                    >
                                        <XCircle size={14} /> Hủy đơn
                                    </button>
                                </div>
                                <button 
                                    onClick={() => deleteOrder(selectedOrder._id)}
                                    className="w-full flex items-center justify-center gap-2 py-4 mt-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                >
                                    <Trash2 size={16} /> Xóa đơn hàng vĩnh viễn
                                </button>
                            </div>
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
