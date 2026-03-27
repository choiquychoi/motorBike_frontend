import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { Phone, MapPin, Mail, Facebook, MessageCircle, Send } from 'lucide-react';

const Contact: React.FC = () => {
    const [contact, setContact] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        content: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchContact = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/contact');
                setContact(res.data);
            } catch (err) {
                console.error('Lỗi khi lấy thông tin:', err);
            }
        };
        fetchContact();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            const res = await axios.post('http://localhost:5000/api/messages', formData);
            setStatus({ type: 'success', message: res.data.message });
            setFormData({ name: '', email: '', phone: '', content: '' }); // Xóa form sau khi gửi thành công
        } catch (err: any) {
            setStatus({ 
                type: 'error', 
                message: err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau.' 
            });
        } finally {
            setLoading(false);
        }
    };

    if (!contact) return <div className="py-20 text-center font-bold font-sans">Đang tải thông tin...</div>;

    return (
        <div className="bg-white min-h-screen font-sans">
            <Helmet>
                <title>{contact.seoConfig?.metaTitle || 'Liên hệ - Motorbike Shop'}</title>
                <meta name="description" content={contact.seoConfig?.metaDescription || 'Liên hệ với chúng tôi để được tư vấn các dòng xe máy mới nhất.'} />
            </Helmet>

            {/* Header Trang */}
            <div className="bg-accent py-20 border-b border-gray-100">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter">Liên hệ <span className="text-primary">với chúng tôi</span></h1>
                    <p className="mt-4 text-gray-500 font-medium max-w-xl mx-auto tracking-tight">Đội ngũ của chúng tôi luôn sẵn sàng hỗ trợ bạn 24/7. Hãy liên hệ ngay để nhận báo giá tốt nhất.</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-24">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                    {/* Cột Trái: Thông tin & Form */}
                    <div className="space-y-12">
                        <div className="space-y-8">
                            <h2 className="section-title text-3xl">Gửi lời nhắn</h2>
                            <p className="text-gray-500 font-medium leading-relaxed">Bạn có thắc mắc về giá xe hay cần tư vấn kỹ thuật? Hãy để lại thông tin, chúng tôi sẽ phản hồi trong vòng 30 phút.</p>
                            
                            {status.message && (
                                <div className={`p-4 rounded-xl font-bold text-center border ${status.type === 'success' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                    {status.message}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <input 
                                        type="text" 
                                        placeholder="Họ tên của bạn*" 
                                        className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                    <input 
                                        type="email" 
                                        placeholder="Địa chỉ Email*" 
                                        className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        required
                                    />
                                </div>
                                <input 
                                    type="tel" 
                                    placeholder="Số điện thoại*" 
                                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    required
                                />
                                <textarea 
                                    placeholder="Nội dung lời nhắn*" 
                                    rows={5}
                                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold resize-none"
                                    value={formData.content}
                                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                                    required
                                ></textarea>
                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="btn-primary w-full md:w-auto flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {loading ? 'Đang gửi...' : 'Gửi lời nhắn ngay'}
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Cột Phải: Thông tin chi tiết & Map */}
                    <div className="space-y-10">
                        <h2 className="section-title text-3xl">Vị trí cửa hàng</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-primary shrink-0">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 uppercase text-[10px] tracking-[0.2em] mb-1">Địa chỉ</h3>
                                    <p className="text-gray-600 font-semibold text-sm leading-relaxed">{contact.address}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-primary shrink-0">
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 uppercase text-[10px] tracking-[0.2em] mb-1">Hotline</h3>
                                    <p className="text-gray-600 font-semibold text-sm leading-relaxed">{contact.phone}</p>
                                </div>
                            </div>
                        </div>

                        {/* Map thật */}
                        <div className="bg-gray-100 h-[450px] rounded-3xl overflow-hidden border-8 border-gray-50 shadow-2xl relative group">
                            <iframe 
                                width="100%" 
                                height="100%" 
                                frameBorder="0" 
                                scrolling="no" 
                                src={`https://maps.google.com/maps?q=${encodeURIComponent(contact.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                title="Shop Location"
                                className="grayscale-[0.2] contrast-[1.1] group-hover:grayscale-0 transition-all duration-700"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
