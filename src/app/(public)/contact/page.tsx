'use client';

import React, { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        setResult({ type: 'ok', text: 'تم إرسال رسالتكم بنجاح! شكراً لتواصلكم.' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        throw new Error(data.error || 'فشل إرسال الرسالة');
      }
    } catch (error: any) {
      setResult({ type: 'err', text: error.message || 'حدث خطأ أثناء الإرسال، يرجى المحاولة لاحقاً.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-academic-50 flex items-center justify-center py-12 px-4" dir="rtl">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-black text-academic-950 mb-3">تواصل معنا</h1>
          <div className="w-20 h-1.5 bg-gold-500 mx-auto rounded-full"></div>
          <p className="text-academic-600 mt-4">نحن هنا للإجابة على استفساراتكم وتلقي ملاحظاتكم</p>
        </div>

        {result && (
          <div
            className={`p-4 rounded-xl mb-8 text-center font-bold text-sm ${
              result.type === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {result.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-academic-900 mb-1.5">الاسم الكامل</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-academic-500 focus:border-transparent bg-gray-50/50 transition-all outline-none text-right"
                placeholder="أدخل اسمك هنا"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-academic-900 mb-1.5">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-academic-500 focus:border-transparent bg-gray-50/50 transition-all outline-none text-right font-mono"
                placeholder="example@mail.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-academic-900 mb-1.5">الموضوع</label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-academic-500 focus:border-transparent bg-gray-50/50 transition-all outline-none text-right"
              placeholder="عن ماذا تود الاستفسار؟"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-academic-900 mb-1.5">الرسالة</label>
            <textarea
              rows={6}
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-academic-500 focus:border-transparent bg-gray-50/50 transition-all outline-none text-right"
              placeholder="اكتب رسالتك بالتفصيل هنا..."
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full bg-academic-900 text-white py-4 rounded-xl font-black text-lg hover:bg-academic-800 transition shadow-lg active:scale-95 disabled:opacity-50"
          >
            {sending ? 'جاري الإرسال...' : 'إرسال الرسالة الآن'}
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center gap-4 bg-academic-50/50 p-4 rounded-2xl border border-academic-100">
            <div className="text-2xl">📧</div>
            <div>
              <h3 className="text-xs font-bold text-academic-700">البريد الإلكتروني</h3>
              <p className="text-academic-950 font-bold text-sm">contact@professor.com</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-academic-50/50 p-4 rounded-2xl border border-academic-100">
            <div className="text-2xl">📱</div>
            <div>
              <h3 className="text-xs font-bold text-academic-700">الهاتف</h3>
              <p className="text-academic-950 font-bold text-sm" dir="ltr">+212 522 00 00 00</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
