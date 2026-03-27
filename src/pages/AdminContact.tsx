import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminContact: React.FC = () => {
    const [formData, setFormData] = useState({
        shopName: '',
        address: '',
        phone: '',
        email: '',
        socialLinks: {
            facebook: '',
            zalo: '',
            youtube: '',
            tiktok: ''
        },
        seoConfig: {
            metaTitle: '',
            metaDescription: ''
        }
    });
    const [message, setMessage] = useState('');

    // Lấy dữ liệu hiện tại từ Database khi vừa vào trang
    useEffect(() => {
        const fetchContact = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/contact');
                if (res.data) setFormData(res.data);
            } catch (err) {
                console.error('Lỗi khi lấy thông tin:', err);
            }
        };
        fetchContact();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        try {
            const token = localStorage.getItem('adminToken');
            await axios.put('http://localhost:5000/api/contact', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage('Cập nhật thông tin thành công!');
        } catch (err: any) {
            setMessage('Lỗi: ' + (err.response?.data?.message || 'Không thể cập nhật'));
        }
    };

    return (
        <div className="max-w-4xl bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-black italic mb-8 border-l-4 border-primary pl-4 uppercase">Chỉnh sửa thông tin shop</h2>
            
            {message && <div className={`p-4 rounded-lg mb-6 font-bold text-center ${message.includes('Lỗi') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>{message}</div>}

            <form onSubmit={handleSubmit} className="space-y-8 font-sans">
                {/* Thông tin cơ bản */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest">Tên Shop</label>
                        <input type="text" className="w-full px-4 py-3 border-2 border-gray-100 rounded-lg focus:border-primary outline-none font-semibold" 
                            value={formData.shopName} onChange={(e) => setFormData({...formData, shopName: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest">Hotline</label>
                        <input type="text" className="w-full px-4 py-3 border-2 border-gray-100 rounded-lg focus:border-primary outline-none font-semibold" 
                            value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest">Địa chỉ</label>
                        <input type="text" className="w-full px-4 py-3 border-2 border-gray-100 rounded-lg focus:border-primary outline-none font-semibold" 
                            value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                    </div>
                </div>

                {/* Mạng xã hội */}
                <div className="pt-6 border-t border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 uppercase text-sm">Liên kết mạng xã hội</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Facebook URL</label>
                            <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-md outline-none" 
                                value={formData.socialLinks?.facebook} onChange={(e) => setFormData({...formData, socialLinks: {...formData.socialLinks, facebook: e.target.value}})} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Zalo (Số điện thoại)</label>
                            <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-md outline-none" 
                                value={formData.socialLinks?.zalo} onChange={(e) => setFormData({...formData, socialLinks: {...formData.socialLinks, zalo: e.target.value}})} />
                        </div>
                    </div>
                </div>

                {/* SEO Config */}
                <div className="pt-6 border-t border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 uppercase text-sm">Cấu hình SEO (Google)</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Meta Title (Tiêu đề SEO)</label>
                            <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-md outline-none" 
                                value={formData.seoConfig?.metaTitle} onChange={(e) => setFormData({...formData, seoConfig: {...formData.seoConfig, metaTitle: e.target.value}})} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Meta Description (Mô tả SEO)</label>
                            <textarea className="w-full px-4 py-2 border border-gray-200 rounded-md outline-none h-24" 
                                value={formData.seoConfig?.metaDescription} onChange={(e) => setFormData({...formData, seoConfig: {...formData.seoConfig, metaDescription: e.target.value}})} />
                        </div>
                    </div>
                </div>

                <button type="submit" className="btn-primary shadow-xl w-full md:w-auto px-16">Lưu thay đổi</button>
            </form>
        </div>
    );
};

export default AdminContact;
