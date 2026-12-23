'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Program {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  shortDescription: string;
  type: string;
  price: number | null;
  currency: string;
  duration: string;
  level: string;
  language: string;
  featuredImage: string | null;
  enrollmentCount: number;
  status: string;
  createdAt: string;
}

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      const response = await fetch('/api/programs');
      if (response.ok) {
        const data = await response.json();
        setPrograms(data);
      }
    } catch (error) {
      console.error('Error fetching programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrograms = programs.filter(p => {
    const matchesSearch = !searchTerm ||
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || p.type === typeFilter;
    const matchesLanguage = !languageFilter || p.language === languageFilter;
    return matchesSearch && matchesType && matchesLanguage;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-academic-50/50">
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <div className="text-center py-12">
            <div className="animate-pulse text-academic-500">Chargement des programmes...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-academic-50/50">
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-academic-950 mb-4">فضاء التعلم والبرامج التكوينية</h1>
          <p className="text-academic-700 max-w-2xl mx-auto">اختر البرنامج التعليمي المناسب للمستوى العمري والمجال المعرفي.</p>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-academic-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-1/3">
            <input
              type="text"
              placeholder="ابحث في العنوان، الكلمات المفتاحية..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-academic-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-academic-500"
            />
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-academic-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-academic-500"
            >
              <option value="">جميع الأنواع</option>
              <option value="FREE">مجاني</option>
              <option value="PAID">مدفوع</option>
            </select>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="px-4 py-2 border border-academic-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-academic-500"
            >
              <option value="">جميع اللغات</option>
              <option value="ar">العربية</option>
              <option value="fr">الفرنسية</option>
              <option value="en">الإنجليزية</option>
            </select>
          </div>
        </div>

        {/* Programs Grid */}
        {filteredPrograms.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            لا توجد برامج متاحة حالياً.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPrograms.map((prog) => (
              <div key={prog.id} className="bg-white rounded-xl border border-academic-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition">
                {prog.featuredImage && (
                  <img
                    src={prog.featuredImage}
                    alt={prog.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6 flex-grow">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-semibold ${
                      prog.type === 'FREE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {prog.type === 'FREE' ? 'مجاني' : 'مدفوع'}
                    </span>
                    {prog.level && (
                      <span className="text-xs text-academic-500">{prog.level}</span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-academic-900 mb-3 hover:text-academic-600 transition">
                    {prog.title}
                  </h3>
                  {prog.subtitle && (
                    <p className="text-academic-600 text-sm mb-2">{prog.subtitle}</p>
                  )}
                  <p className="text-academic-600 text-sm mb-4 line-clamp-3">
                    {prog.shortDescription}
                  </p>
                  <div className="text-xs text-academic-500 space-y-1 mb-4">
                    {prog.duration && (
                      <p><strong>المدة:</strong> {prog.duration}</p>
                    )}
                    {prog.currency && (
                      <p><strong>السعر:</strong> {prog.price ? `${prog.price} ${prog.currency}` : 'مجاني'}</p>
                    )}
                  </div>
                </div>
                <div className="px-6 py-4 bg-academic-50 border-t border-academic-100 flex justify-between items-center">
                  <Link href={`/programs/${prog.slug}`} className="text-academic-700 font-semibold text-sm hover:underline">
                    عرض التفاصيل والتسجيل ←
                  </Link>
                  <span className="text-xs text-academic-500">
                    {prog.enrollmentCount} طالب
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
