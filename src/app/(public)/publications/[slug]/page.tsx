'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const typeLabels: Record<string, string> = {
  ARTICLE: 'مقالة علمية', BOOK: 'كتاب', RESEARCH_PAPER: 'بحث محكم',
  THESIS: 'رسالة', CONFERENCE_PAPER: 'ورقة مؤتمر', REPORT: 'تقرير', OTHER: 'أخرى',
};

export default function PublicationDetailPage() {
  const params = useParams();
  const pubId = (params?.id as string) || (params?.slug as string);
  const [pub, setPub] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pubId) return;
    setLoading(true);
    fetch(`/api/publications/${pubId}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => { setPub(data); setLoading(false); })
      .catch(() => { setPub(null); setLoading(false); });
  }, [pubId]);

  if (loading) return <div className="text-center py-20 text-academic-500">جاري التحميل...</div>;

  if (!pub) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-gray-500 mb-4">المنشور غير موجود</p>
        <Link href="/publications" className="text-academic-600 hover:underline">← العودة للمنشورات</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-academic-50/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/publications" className="inline-flex items-center text-academic-600 hover:text-academic-800 mb-6 text-sm">
          ← العودة للمنشورات
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              pub.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'
            }`}>
              {pub.status === 'PUBLISHED' ? 'منشور' : 'مسودة'}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-academic-100 text-academic-700">
              {typeLabels[pub.type] || pub.type}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-academic-900 mb-6 leading-relaxed">{pub.title}</h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-b border-academic-100 mb-6">
            {pub.journal && <div><p className="text-xs text-academic-500 mb-1">المجلة</p><p className="font-semibold text-academic-900 text-sm">{pub.journal}</p></div>}
            {pub.publisher && <div><p className="text-xs text-academic-500 mb-1">الناشر</p><p className="font-semibold text-academic-900 text-sm">{pub.publisher}</p></div>}
            {pub.publishedDate && <div><p className="text-xs text-academic-500 mb-1">تاريخ النشر</p><p className="font-semibold text-academic-900 text-sm">{new Date(pub.publishedDate).toLocaleDateString('fr-FR')}</p></div>}
            <div><p className="text-xs text-academic-500 mb-1">المشاهدات</p><p className="font-semibold text-academic-900 text-sm">{pub.viewCount}</p></div>
          </div>

          {pub.professor && (
            <div className="flex items-center gap-3 py-4 border-t border-academic-100">
              {pub.professor.profileImage ? (
                <img src={pub.professor.profileImage} alt="" className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-academic-200 flex items-center justify-center text-academic-600 font-bold text-lg">
                  {pub.professor.title || 'أ'}
                </div>
              )}
              <div>
                <p className="font-semibold text-academic-900">
                  {pub.professor.academicTitle} {pub.professor.user?.firstName} {pub.professor.user?.lastName}
                </p>
                <p className="text-sm text-academic-500">{pub.professor.institution}</p>
              </div>
            </div>
          )}
        </div>

        {pub.abstract && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
            <h2 className="text-lg font-bold text-academic-900 mb-3">الملخص</h2>
            <p className="text-academic-700 leading-relaxed">{pub.abstract}</p>
          </div>
        )}

        {pub.content && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
            <h2 className="text-lg font-bold text-academic-900 mb-4">المحتوى الكامل</h2>
            <div className="text-academic-700 leading-relaxed whitespace-pre-line">
              {pub.content}
            </div>
          </div>
        )}

        {(pub.keywords || pub.doi) && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
            <div className="flex flex-wrap gap-6">
              {pub.keywords && (
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-academic-500 mb-2">الكلمات المفتاحية</h3>
                  <div className="flex flex-wrap gap-2">
                    {pub.keywords.split(',').map((kw: string, i: number) => (
                      <span key={i} className="bg-academic-100 text-academic-700 text-xs px-3 py-1 rounded-full">{kw.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {pub.doi && (
                <div>
                  <h3 className="text-sm font-semibold text-academic-500 mb-1">DOI</h3>
                  <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer" className="text-academic-600 hover:underline text-sm break-all">{pub.doi}</a>
                </div>
              )}
            </div>
          </div>
        )}

        {pub.files && pub.files.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8">
            <h2 className="text-lg font-bold text-academic-900 mb-4">الملفات المرفقة</h2>
            <div className="space-y-2">
              {pub.files.map((file: any) => (
                <a key={file.id} href={file.filePath} download className="flex items-center gap-3 p-3 bg-academic-50 rounded-lg hover:bg-academic-100 transition">
                  <span className="text-2xl">📎</span>
                  <div>
                    <p className="font-medium text-academic-900 text-sm">{file.fileName}</p>
                    <p className="text-xs text-academic-500">{(file.fileSize / 1024).toFixed(1)} KB — {file.fileType}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
