'use client';

import { useState, useEffect } from 'react';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';
  reply?: string;
  repliedAt?: string;
  repliedByUser?: { firstName?: string; lastName?: string };
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'NEW' | 'REPLIED'>('ALL');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMessage = async (msg: ContactMessage) => {
    setSelectedMessage(msg);
    setReplyText(msg.reply || '');

    // Marquer comme lu si le message était NEW
    if (msg.status === 'NEW') {
      try {
        await fetch(`/api/messages/${msg.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'READ' }),
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status: 'READ' } : m))
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMessage || !replyText.trim()) return;

    setSavingReply(true);
    try {
      const res = await fetch(`/api/messages/${selectedMessage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: replyText, status: 'REPLIED' }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedMessage(data.message);
        setMessages((prev) =>
          prev.map((m) => (m.id === selectedMessage.id ? data.message : m))
        );
        alert('تم حفظ الرد وإرساله إلى صاحب الرسالة ✅');
      } else {
        console.error('Réponse non sauvée:', data);
        alert('تعذر حفظ الرد: ' + (data.error || 'خطأ غير معروف'));
      }
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء حفظ الرد');
    } finally {
      setSavingReply(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذه الرسالة؟')) return;

    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessages(messages.filter((m) => m.id !== id));
        if (selectedMessage?.id === id) setSelectedMessage(null);
      } else {
        alert('تعذر حذف الرسالة');
      }
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء الحذف');
    }
  };

  const filteredMessages = messages.filter((m) => {
    if (filter === 'NEW') return m.status === 'NEW';
    if (filter === 'REPLIED') return m.status === 'REPLIED';
    return true;
  });

  if (loading) {
    return <div className="text-center py-12 text-academic-600">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-academic-950">✉️ رسائل واستفسارات الزوار</h1>
          <p className="text-academic-600 text-sm mt-1">
            متابعة الرسائل الواردة من نموذج التواصل، قراءتها، والرد عليها
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-gray-200">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'ALL'
                ? 'bg-academic-900 text-white'
                : 'text-gray-600 hover:text-academic-900'
            }`}
          >
            الكل ({messages.length})
          </button>
          <button
            onClick={() => setFilter('NEW')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'NEW'
                ? 'bg-amber-500 text-white'
                : 'text-gray-600 hover:text-amber-600'
            }`}
          >
            جديدة ({messages.filter((m) => m.status === 'NEW').length})
          </button>
          <button
            onClick={() => setFilter('REPLIED')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'REPLIED'
                ? 'bg-emerald-600 text-white'
                : 'text-gray-600 hover:text-emerald-700'
            }`}
          >
            تم الرد ({messages.filter((m) => m.status === 'REPLIED').length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages List (2 columns on large screens) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-100">
            {filteredMessages.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                لا توجد رسائل مطابقة لهذا التصنيف.
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => handleOpenMessage(msg)}
                  className={`p-5 cursor-pointer transition-colors hover:bg-academic-50/70 flex items-start justify-between gap-4 ${
                    selectedMessage?.id === msg.id ? 'bg-academic-50 border-r-4 border-academic-700' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-academic-950 text-base">{msg.name}</span>
                      <span className="text-xs text-gray-400 font-mono">({msg.email})</span>
                      {msg.status === 'NEW' && (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                          جديدة
                        </span>
                      )}
                      {msg.status === 'REPLIED' && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                          تم الرد ✓
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-academic-800">{msg.subject}</div>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                  <div className="text-left flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-[11px] text-gray-400 font-medium">
                      {new Date(msg.createdAt).toLocaleDateString('ar-MA')}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(msg.id);
                      }}
                      className="text-red-500 hover:text-red-700 text-xs hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Message details & Reply Panel (1 column on large screens) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {selectedMessage ? (
            <div className="space-y-6 text-right">
              <div className="border-b border-gray-100 pb-4">
                <span className="text-xs text-gray-400 font-medium">
                  {new Date(selectedMessage.createdAt).toLocaleString('ar-MA')}
                </span>
                <h2 className="text-xl font-black text-academic-950 mt-1">
                  {selectedMessage.subject}
                </h2>
                <div className="mt-2 text-sm text-gray-600 space-y-0.5">
                  <div>
                    <span className="font-bold text-academic-900">المرسل:</span> {selectedMessage.name}
                  </div>
                  <div>
                    <span className="font-bold text-academic-900">البريد الإلكتروني:</span>{' '}
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-blue-600 hover:underline font-mono text-xs"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Contenu du message */}
              <div className="bg-academic-50/60 p-4 rounded-xl border border-academic-100">
                <h3 className="text-xs font-bold text-academic-700 uppercase mb-2">نص الرسالة:</h3>
                <p className="text-academic-900 text-sm whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </p>
              </div>

              {/* Formulaire de réponse */}
              <form onSubmit={handleSendReply} className="space-y-3 pt-2">
                <label className="block text-sm font-bold text-academic-950">
                  {selectedMessage.reply ? 'الرد المسجل:' : 'كتابة الرد:'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-academic-500 text-sm"
                  placeholder="اكتب ردك على هذه الرسالة..."
                />
                <button
                  type="submit"
                  disabled={savingReply}
                  className="w-full bg-academic-900 hover:bg-academic-800 text-white py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50"
                >
                  {savingReply ? 'جاري الحفظ...' : 'حفظ الرد وتحديث الحالة'}
                </button>
              </form>
            </div>
          ) : (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center text-gray-400 p-6">
              <span className="text-4xl mb-3">📩</span>
              <p className="text-sm font-medium">
                اختر رسالة من القائمة لعرض تفاصيلها والرد عليها
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
