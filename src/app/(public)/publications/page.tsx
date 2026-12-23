'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Publication {
  id: string;
  title: string;
  slug: string;
  type: string;
  abstract: string;
  publishedDate: string | null;
  publisher: string | null;
  journal: string | null;
  keywords: string | null;
  viewCount: number;
  downloadCount: number;
  featuredImage: string | null;
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    try {
      const response = await fetch('/api/publications');
      if (response.ok) {
        const data = await response.json();
        setPublications(data);
      }
    } catch (error) {
      console.error('Error fetching publications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      ARTICLE: 'مقالة علمية',
      BOOK: 'كتاب',
      RESEARCH_PAPER: 'بحث محكم',
      THESIS: 'رسالة',
      CONFERENCE_PAPER: 'ورقة مؤتمر',
      REPORT: 'تقرير',
      OTHER: 'أخرى',
    };
    return labels[type] || type;
  };

  const filteredPublications = publications.filter(p => {
    const matchesSearch = !searchTerm ||
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.abstract?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || p.type === typeFilter;
    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-academic-50/50">
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <div className="text-center py-12">
            <div className="animate-pulse text-academic-500">Chargement المنشورات...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-academic-50/50">
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-academic-950 mb-4">الأبحاث، الكتب والمقالات العلمية</h1>
          <p className="text-academic-700 max-w-2xl mx-auto">تصفح الإنتاج العلمي للأستاذ الباحث، المنشورات المحكمة، والكتب الأكاديمية المصنفة حسب الموضوع والسنة.</p>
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
              <option value="ARTICLE">مقالة علمية</option>
              <option value="BOOK">كتاب</option>
              <option value="RESEARCH_PAPER">بحث محكم</option>
              <option value="THESIS">رسالة</option>
              <option value="CONFERENCE_PAPER">ورقة مؤتمر</option>
            </select>
          </div>
        </div>

        {/* Publications Grid */}
        {filteredPublications.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            لا توجد منشورات متاحة حالياً.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPublications.map((pub) => (
              <div key={pub.id} className="bg-white rounded-xl border border-academic-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
                {pub.featuredImage && (
                  <img
                    src={pub.featuredImage}
                    alt={pub.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <span className="inline-block bg-academic-100 text-academic-800 text-xs px-2.5 py-1 rounded-full font-semibold mb-3">
                    {getTypeLabel(pub.type)}
                  </span>
                  <h3 className="text-xl font-bold text-academic-900 mb-3 hover:text-academic-600 transition">
                    {pub.title}
                  </h3>
                  <p className="text-academic-600 text-sm mb-4 line-clamp-3">
                    {pub.abstract}
                  </p>
                  <div className="text-xs text-academic-500 space-y-1 mb-4">
                    {pub.journal && (
                      <p><strong>المجلة:</strong> {pub.journal}</p>
                    )}
                    {pub.publishedDate && (
                      <p><strong>تاريخ النشر:</strong> {new Date(pub.publishedDate).toLocaleDateString('fr-FR')}</p>
                    )}
                    {pub.keywords && (
                      <p><strong>الكلمات المفتاحية:</strong> {pub.keywords}</p>
                    )}
                  </div>
                </div>
                <div className="px-6 py-4 bg-academic-50 border-t border-academic-100 flex justify-between items-center">
                  <Link href={`/publications/${pub.slug}`} className="text-academic-700 font-semibold text-sm hover:underline">
                    التفاصيل والقراءة ←
                  </Link>
                  <span className="text-xs text-academic-500">
                    👁 {pub.viewCount} | 📥 {pub.downloadCount}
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
