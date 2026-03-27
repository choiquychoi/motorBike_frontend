import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Save, ArrowLeft, Sparkles, Image as ImageIcon, Globe, Lock, AlertCircle } from 'lucide-react';

const AdminNewsEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        thumbnail: '',
        isPublished: false
    });
    const [aiTopic, setAiTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [loading, setLoading] = useState(isEdit);
    const [errors, setErrors] = useState<string[]>([]);

    // Hàm chuyển đổi slug "ngon" - không xóa gạch ngang ở cuối khi đang gõ
    const slugify = (text: string) => {
        return text.toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Khử dấu
            .replace(/[đĐ]/g, 'd')
            .replace(/([^0-9a-z-\s])/g, '') // Xóa ký tự đặc biệt trừ gạch ngang và khoảng trắng
            .replace(/(\s+)/g, '-') // Thay khoảng trắng bằng gạch ngang
            .replace(/-+/g, '-'); // Xóa gạch ngang thừa (nhưng không xóa ở cuối để gõ tiếp được)
    };

    // Hàm dọn dẹp cuối cùng (chỉ dùng khi submit hoặc blur)
    const finalCleanSlug = (slug: string) => {
        return slug.replace(/^-+|-+$/g, '');
    };

    useEffect(() => {
        if (isEdit) {
            const fetchArticle = async () => {
                try {
                    const token = localStorage.getItem('adminToken');
                    const res = await axios.get(`http://localhost:5000/api/news/id/${id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setFormData(res.data);
                } catch (err) {
                    console.error('Lỗi lấy bài viết:', err);
                } finally {
                    setLoading(false);
                }
            };
            fetchArticle();
        }
    }, [id, isEdit]);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setFormData(prev => ({
            ...prev,
            title,
            slug: isEdit ? prev.slug : slugify(title)
        }));
    };

    const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Chỉ slugify ký tự, giữ nguyên để người dùng gõ tiếp
        setFormData({ ...formData, slug: slugify(e.target.value) });
    };

    const validateForm = () => {
        const newErrors: string[] = [];
        if (!formData.title.trim()) newErrors.push('Tiêu đề không được để trống');
        if (!formData.content.trim()) newErrors.push('Nội dung không được để trống');
        
        // Dọn dẹp slug lần cuối trước khi check
        const cleanSlug = finalCleanSlug(formData.slug);
        if (!cleanSlug) newErrors.push('Slug không được để trống');
        
        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleAIGenerate = async () => {
        if (!aiTopic) return alert('Vui lòng nhập chủ đề để AI viết bài');
        
        const confirmGen = window.confirm('AI sẽ tạo nội dung mới và ghi đè lên các trường Tiêu đề, Slug, Tóm tắt và Nội dung hiện tại. Bạn có chắc chắn muốn tiếp tục?');
        if (!confirmGen) return;

        setIsGenerating(true);
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.post('http://localhost:5000/api/ai/generate-news', 
                { topic: aiTopic },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            setFormData({
                ...formData,
                title: res.data.title,
                slug: finalCleanSlug(slugify(res.data.slug || res.data.title)),
                excerpt: res.data.excerpt,
                content: res.data.content
            });
            alert('AI đã viết bài xong! Bạn hãy kiểm tra và chỉnh sửa lại trước khi lưu.');
        } catch (err: any) {
            alert('Lỗi khi gọi AI: ' + (err.response?.data?.message || err.message));
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) {
            window.scrollTo(0, 0);
            return;
        }

        const submitData = {
            ...formData,
            slug: finalCleanSlug(formData.slug) // Dọn dẹp slug sạch sẽ trước khi gửi đi
        };

        try {
            const token = localStorage.getItem('adminToken');
            if (isEdit) {
                await axios.put(`http://localhost:5000/api/news/${id}`, submitData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('http://localhost:5000/api/news', submitData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            navigate('/admin/news');
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || err.message;
            alert('Lỗi khi lưu bài viết: ' + errorMsg);
        }
    };

    const modules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['link', 'image'],
            ['clean']
        ],
    };

    if (loading) return <div className="p-20 text-center font-black italic uppercase animate-pulse">Đang tải nội dung...</div>;

    return (
        <div className="animate-in fade-in duration-500 pb-20">
            <div className="flex items-center justify-between mb-10">
                <button onClick={() => navigate('/admin/news')} className="flex items-center gap-2 text-gray-400 hover:text-primary font-black uppercase text-[10px] tracking-widest transition-colors">
                    <ArrowLeft size={16} /> Quay lại danh sách
                </button>
                <div className="flex gap-4">
                    <button 
                        onClick={() => setFormData({...formData, isPublished: !formData.isPublished})}
                        className={`px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all ${formData.isPublished ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`}
                    >
                        {formData.isPublished ? <Globe size={14} /> : <Lock size={14} />}
                        {formData.isPublished ? 'Công khai' : 'Bản nháp'}
                    </button>
                    <button onClick={handleSubmit} className="bg-primary text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:bg-secondary transition-all shadow-lg shadow-red-500/20">
                        <Save size={16} /> Lưu bài viết
                    </button>
                </div>
            </div>

            {/* Error Messages */}
            {errors.length > 0 && (
                <div className="mb-8 bg-red-50 border-l-4 border-red-500 p-6 rounded-2xl animate-in slide-in-from-top duration-300">
                    <div className="flex items-center gap-3 mb-3">
                        <AlertCircle className="text-red-500" size={20} />
                        <h4 className="text-red-700 font-black uppercase text-[10px] tracking-widest">Vui lòng kiểm tra lại thông tin:</h4>
                    </div>
                    <ul className="list-disc list-inside space-y-1">
                        {errors.map((err, idx) => (
                            <li key={idx} className="text-red-600 text-xs font-bold">{err}</li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Tiêu đề bài viết</label>
                            <input 
                                type="text" 
                                className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-black italic text-xl uppercase tracking-tight"
                                value={formData.title}
                                onChange={handleTitleChange}
                                placeholder="Nhập tiêu đề hấp dẫn..."
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Nội dung bài viết</label>
                            <div className="rounded-2xl overflow-hidden border-2 border-gray-50">
                                <ReactQuill 
                                    theme="snow" 
                                    value={formData.content} 
                                    onChange={(content) => setFormData({...formData, content})}
                                    modules={modules}
                                    className="min-h-[400px]"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-secondary p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform duration-1000">
                            <Sparkles size={100} />
                        </div>
                        <h3 className="text-lg font-black italic uppercase tracking-tighter mb-6 flex items-center gap-3">
                            <Sparkles className="text-primary" /> AI Writer <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded italic">Gemini 1.5</span>
                        </h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-6 leading-relaxed">Nhập chủ đề và AI sẽ viết một bài viết chuẩn SEO cho bạn trong giây lát.</p>
                        
                        <div className="space-y-4 relative z-10">
                            <textarea 
                                className="w-full bg-black/30 border border-gray-800 rounded-2xl p-4 text-sm font-medium outline-none focus:border-primary transition-all placeholder:text-gray-600"
                                rows={3}
                                placeholder="Ví dụ: Cách chăm sóc cây tùng bồng lai để bàn..."
                                value={aiTopic}
                                onChange={(e) => setAiTopic(e.target.value)}
                            />
                            <button 
                                onClick={handleAIGenerate}
                                disabled={isGenerating}
                                className="w-full bg-primary py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-white hover:text-primary transition-all disabled:opacity-50"
                            >
                                {isGenerating ? 'Đang viết bài...' : 'Tạo bài viết bằng AI'}
                            </button>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Slug (Đường dẫn URL)</label>
                            <div className="relative group/slug">
                                <input 
                                    type="text" 
                                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-black italic text-xs uppercase tracking-tight text-gray-400 focus:text-primary"
                                    value={formData.slug}
                                    onChange={handleSlugChange}
                                    onBlur={() => setFormData({...formData, slug: finalCleanSlug(formData.slug)})}
                                    placeholder="vi-du-duong-dan-bai-viet"
                                />
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none opacity-20 group-focus-within/slug:opacity-100 transition-opacity">
                                    <Globe size={14} className="text-primary" />
                                </div>
                            </div>
                            <p className="mt-3 text-[9px] text-gray-400 font-bold uppercase tracking-widest italic leading-relaxed">Gõ khoảng trắng sẽ tự biến thành dấu gạch ngang.</p>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Ảnh bìa (URL)</label>
                            <div className="flex gap-3">
                                <input 
                                    type="text" 
                                    className="flex-grow px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-primary rounded-xl outline-none transition-all font-bold text-xs"
                                    value={formData.thumbnail}
                                    onChange={(e) => setFormData({...formData, thumbnail: e.target.value})}
                                    placeholder="https://..."
                                />
                                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300 border-2 border-gray-100 overflow-hidden shrink-0">
                                    {formData.thumbnail ? <img src={formData.thumbnail} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={20} />}
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Tóm tắt ngắn</label>
                            <textarea 
                                className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-medium text-xs leading-relaxed"
                                rows={4}
                                value={formData.excerpt}
                                onChange={(e) => setFormData({...formData, excerpt: e.target.value})}
                                placeholder="Viết một đoạn ngắn giới thiệu bài viết..."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminNewsEditor;
