'use client';

import { useState, useEffect } from 'react';

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  featuredImage?: string;
  viewCount: number;
  publishedAt?: string;
  createdAt: string;
  author?: { firstName?: string; lastName?: string; email: string };
}

export default function AdminNewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');
  const [featuredImage, setFeaturedImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      if (data.success) {
        setNews(data.news);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .trim()
      .toLowerCase()
      .replace(/[^ء-يa-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('');
    setStatus('PUBLISHED');
    setFeaturedImage('');
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: NewsItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setSlug(item.slug);
    setExcerpt(item.excerpt || '');
    setContent(item.content || '');
    setStatus(item.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT');
    setFeaturedImage(item.featuredImage || '');
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title,
      slug: slug || generateSlug(title),
      excerpt,
      content,
      status,
      featuredImage,
    };

    try {
      const url = editingItem ? `/api/news/${editingItem.id}` : '/api/news';
      const method = editingItem ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de l’enregistrement');
      }

      setModalOpen(false);
      fetchNews();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا المقال الإخباري؟')) return;

    try {
      const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNews(news.filter((n) => n.id !== id));
      } else {
        alert('تعذر حذف المقال');
      }
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء الحذف');
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-academic-600">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-academic-950">📰 إدارة الأخبار والمستجدات</h1>
          <p className="text-academic-600 text-sm mt-1">
            إضافة وتعديل مقالات الأخبار والإعلانات الهامة بالموقع
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>+</span>
          <span>إضافة مقال إخباري جديد</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-academic-50 border-b border-gray-200 text-academic-700 text-xs font-bold uppercase">
            <tr>
              <th className="px-6 py-4">العنوان</th>
              <th className="px-6 py-4">الحالة</th>
              <th className="px-6 py-4">المشاهدات</th>
              <th className="px-6 py-4">تاريخ النشر</th>
              <th className="px-6 py-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {news.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                  لا توجد أخبار مضافة حتى الآن. انقر على « إضافة مقال إخباري جديد » للبدء.
                </td>
              </tr>
            ) : (
              news.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-academic-950">{item.title}</div>
                    <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                      {item.excerpt || item.slug}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        item.status === 'PUBLISHED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status === 'PUBLISHED' ? 'منشور ✓' : 'مسودة'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-gray-600">{item.viewCount || 0}</td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString('ar-MA')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="text-academic-600 hover:text-academic-900 font-bold hover:underline"
                      >
                        تعديل
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 hover:text-red-800 font-bold hover:underline"
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal create / edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl overflow-y-auto max-h-[90vh] text-right">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
              <h2 className="text-xl font-bold text-academic-950">
                {editingItem ? 'تعديل المقال الإخباري' : 'إضافة مقال إخباري جديد'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  عنوان الخبر <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingItem) setSlug(generateSlug(e.target.value));
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="أدخل عنوان المقال الإخباري..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  الرابط الدائم (Slug) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm font-mono"
                  placeholder="slug-du-titre"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  رابط الصورة البارزة (اختياري)
                </label>
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="https://... ou /images/..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  الموجز / المقتطف (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="ملخص قصير للخبر..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  المحتوى الكامل للمقال
                </label>
                <textarea
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="اكتب تفاصيل الخبر هنا..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">حالة النشر</label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                >
                  <option value="PUBLISHED">منشور علناً (PUBLISHED)</option>
                  <option value="DRAFT">مسودة غير منشورة (DRAFT)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-academic-900 hover:bg-academic-800 text-white px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50"
                >
                  {saving ? 'جاري الحفظ...' : editingItem ? 'تحديث المقال' : 'نشر المقال'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
