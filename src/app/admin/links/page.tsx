'use client';

import { useState, useEffect } from 'react';

interface ScientificLink {
  id: string;
  title: string;
  description?: string;
  url: string;
  icon?: string;
  order: number;
  isActive: boolean;
  category?: { id: string; name: string };
  createdAt: string;
}

export default function AdminLinksPage() {
  const [links, setLinks] = useState<ScientificLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScientificLink | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('🔗');
  const [order, setOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links');
      const data = await res.json();
      if (data.success) {
        setLinks(data.links);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setTitle('');
    setUrl('');
    setDescription('');
    setIcon('🔗');
    setOrder('0');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: ScientificLink) => {
    setEditingItem(item);
    setTitle(item.title);
    setUrl(item.url);
    setDescription(item.description || '');
    setIcon(item.icon || '🔗');
    setOrder(String(item.order || 0));
    setIsActive(item.isActive);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title,
      url,
      description,
      icon,
      order: parseInt(order) || 0,
      isActive,
    };

    try {
      const endpoint = editingItem ? `/api/links/${editingItem.id}` : '/api/links';
      const method = editingItem ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de l’enregistrement');
      }

      setModalOpen(false);
      fetchLinks();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا الرابط؟')) return;

    try {
      const res = await fetch(`/api/links/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setLinks(links.filter((l) => l.id !== id));
      } else {
        alert('تعذر حذف الرابط');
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
          <h1 className="text-2xl font-black text-academic-950">🔗 إدارة الروابط العلمية والمواقع المفيدة</h1>
          <p className="text-academic-600 text-sm mt-1">
            إضافة وإدارة روابط المواقع العلمية، المجلات، والمؤسسات الأكاديمية
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>+</span>
          <span>إضافة رابط جديد</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-academic-50 border-b border-gray-200 text-academic-700 text-xs font-bold uppercase">
            <tr>
              <th className="px-6 py-4">الرمز</th>
              <th className="px-6 py-4">اسم الموقع / الرابط</th>
              <th className="px-6 py-4">الرابط الإلكتروني</th>
              <th className="px-6 py-4">الترتيب</th>
              <th className="px-6 py-4">الحالة</th>
              <th className="px-6 py-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {links.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                  لا توجد روابط علمية مضافة حتى الآن. انقر على « إضافة رابط جديد ».
                </td>
              </tr>
            ) : (
              links.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 text-2xl">{item.icon || '🔗'}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-academic-950">{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                        {item.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-xs font-mono inline-flex items-center gap-1"
                    >
                      <span className="truncate max-w-[200px]">{item.url}</span>
                      <span>↗</span>
                    </a>
                  </td>
                  <td className="px-6 py-4 font-mono text-gray-600">{item.order}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        item.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.isActive ? 'نشط' : 'معطل'}
                    </span>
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
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl overflow-y-auto max-h-[90vh] text-right">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
              <h2 className="text-xl font-bold text-academic-950">
                {editingItem ? 'تعديل الرابط العلمي' : 'إضافة رابط علمي جديد'}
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
                  عنوان أو اسم الموقع <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="مثال: مجمع اللغة العربية، بوابة الأبحاث..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  الرابط الكامل (URL) <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm font-mono"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  أيقونة أو رمز تعبيري (Emoji)
                </label>
                <input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="🔗 أو 📚 أو 🏛️..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  وصف مختصر
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="نبذة عن هذا الموقع أو الرابط..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">الترتيب</label>
                  <input
                    type="number"
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  />
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span className="text-sm font-bold text-gray-700">رابط نشط ويظهر للزوار</span>
                  </label>
                </div>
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
                  {saving ? 'جاري الحفظ...' : editingItem ? 'تحديث الرابط' : 'إضافة الرابط'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
