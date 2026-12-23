'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function ProgramDetailPage() {
  const params = useParams();
  const programId = (params?.id as string) || (params?.slug as string);
  const { data: session, status } = useSession();
  const [program, setProgram] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentState, setEnrollmentState] = useState<'NONE' | 'PENDING' | 'ACTIVE'>(
    'NONE'
  );
  const [pendingRef, setPendingRef] = useState('');
  const [paymentInstructions, setPaymentInstructions] = useState('');
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (!programId) return;
    setLoading(true);
    fetch(`/api/programs/${programId}`)
      .then(res => res.json())
      .then(data => setProgram(data))
      .catch(() => {})
      .finally(() => setLoading(false));

    if (status === 'authenticated') {
      fetch('/api/enrollments')
        .then(res => res.json())
        .then((data: any[]) => {
          const e = (Array.isArray(data) ? data : []).find((x) => x.programId === programId);
          if (!e) {
            setEnrollmentState('NONE');
          } else if (String(e.status).toUpperCase() === 'ACTIVE') {
            setEnrollmentState('ACTIVE');
          } else {
            setEnrollmentState('PENDING');
            const ref = e.payments?.[0]?.reference || '';
            setPendingRef(ref);
          }
        })
        .catch(() => {});
    }

    // Instructions de paiement affichées aux programmes payants
    fetch('/api/settings')
      .then(res => (res.ok ? res.json() : null))
      .then((data: any) => {
        if (data?.paymentInstructions) setPaymentInstructions(data.paymentInstructions);
      })
      .catch(() => {});
  }, [programId, status]);

  const handleEnroll = async () => {
    if (!session) {
      window.location.href = '/login?redirect=/programs/' + programId;
      return;
    }

    setEnrolling(true);
    try {
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erreur lors de l'inscription");

      if (data.pendingValidation) {
        setEnrollmentState('PENDING');
        setPendingRef(data.payment?.reference || '');
        setShowInstructions(true);
      } else {
        setEnrollmentState('ACTIVE');
      }
    } catch (err: any) {
      alert('❌ ' + (err.message || "Erreur lors de l'inscription"));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-academic-500">جاري التحميل...</div>;
  }

  if (!program) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-gray-500 mb-4">البرنامج غير موجود</p>
        <Link href="/programs" className="text-academic-600 hover:underline">← العودة للبرامج</Link>
      </div>
    );
  }

  const programTypeUpper = String(program.type || '').toUpperCase();
  const isFreeProgram = programTypeUpper === 'FREE';
  const canViewFullContent = isFreeProgram || enrollmentState === 'ACTIVE';
  const isLoggedIn = !!session;

  return (
    <div className="min-h-screen bg-academic-50/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/programs" className="inline-flex items-center text-academic-600 hover:text-academic-800 mb-6 text-sm">
          ← العودة للبرامج
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              program.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'
            }`}>
              {program.status === 'PUBLISHED' ? 'نشط' : 'مسودة'}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isFreeProgram ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
            }`}>
              {isFreeProgram ? 'مجاني' : 'مدفوع'}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-academic-900 mb-4">{program.title}</h1>
          {program.subtitle && <p className="text-xl text-academic-600 mb-6">{program.subtitle}</p>}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-b border-academic-100 mb-6">
            {program.duration && (
              <div><p className="text-xs text-academic-500 mb-1">المدة</p><p className="font-semibold text-academic-900">{program.duration}</p></div>
            )}
            {program.level && (
              <div><p className="text-xs text-academic-500 mb-1">المستوى</p><p className="font-semibold text-academic-900">{program.level}</p></div>
            )}
            <div>
              <p className="text-xs text-academic-500 mb-1">السعر</p>
              <p className="font-semibold text-emerald-600">
                {isFreeProgram ? 'مجاني' : `${program.price} ${program.currency || 'MAD'}`}
              </p>
            </div>
            <div><p className="text-xs text-academic-500 mb-1">المستخدمون</p><p className="font-semibold text-academic-900">{program.enrollmentCount} طالب</p></div>
          </div>

          {program.professor && (
            <div className="flex items-center gap-3 py-4 border-t border-academic-100">
              {program.professor.profileImage ? (
                <img src={program.professor.profileImage} alt="" className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-academic-200 flex items-center justify-center text-academic-600 font-bold text-lg">
                  {program.professor.title || 'أ'}
                </div>
              )}
              <div>
                <p className="font-semibold text-academic-900">
                  {program.professor.academicTitle} {program.professor.user?.firstName} {program.professor.user?.lastName}
                </p>
                <p className="text-sm text-academic-500">{program.professor.specialization}</p>
              </div>
            </div>
          )}
        </div>

        {/* Enrollment / Payment Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-academic-900 mb-2">سجل الآن في البرنامج</h2>
              <p className="text-academic-600">
                {isFreeProgram
                  ? 'هذا البرنامج مجاني! سجل الآن وابدأ التعلم.'
                  : `سعر ${program.price} ${program.currency || 'MAD'}. سجّل الآن للوصول إلى جميع الدروس.`}
              </p>
            </div>

            {/* Button logic */}
            {session ? (
              enrollmentState === 'ACTIVE' ? (
                <Link
                  href={`/student/course/${program.slug}`}
                  className="bg-emerald-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-emerald-700 transition shadow-md"
                >
                  ابدأ التعلم →
                </Link>
              ) : enrollmentState === 'PENDING' ? (
                /* Inscription payante en attente de validation */
                <div className="flex flex-col items-end gap-2">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-800">
                    ⏳ <strong>Inscription en attente de validation</strong>
                    {pendingRef && <span className="block text-xs mt-1">Référence : {pendingRef}</span>}
                  </div>
                  {showInstructions && paymentInstructions && (
                    <div className="bg-white border border-yellow-200 rounded-lg px-4 py-3 text-xs text-gray-600 max-w-sm whitespace-pre-line">
                      {paymentInstructions}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 max-w-xs text-right">
                    L'administration vérifie la réception de votre paiement puis active votre accès (vous serez notifié par email).
                  </p>
                </div>
              ) : isFreeProgram ? (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="bg-academic-900 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-academic-800 transition disabled:opacity-50 shadow-md"
                >
                  {enrolling ? '⏳ جاري التسجيل...' : 'تسجيل مجاني'}
                </button>
              ) : (
                /* Paid, not enrolled → request enrollment (manual payment flow) */
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="bg-emerald-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-emerald-700 transition shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50"
                  >
                    {enrolling ? '⏳ جاري التسجيل...' : `الدفع والتسجيل — ${program.price} ${program.currency || 'MAD'}`}
                  </button>
                  {paymentInstructions && (
                    <button
                      onClick={() => setShowInstructions(true)}
                      className="text-xs text-academic-600 hover:text-academic-900 underline"
                    >
                      How to pay (virement / mobile money)
                    </button>
                  )}
                </div>
              )
            ) : (
              <Link
                href="/login?redirect=/programs/"
                className="bg-academic-900 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-academic-800 transition shadow-md text-center"
              >
                تسجيل الدخول أولاً
              </Link>
            )}
          </div>

          {showInstructions && paymentInstructions && (
            <div className="mt-6 bg-academic-50 border border-academic-100 rounded-lg p-5">
              <h3 className="text-sm font-bold text-academic-900 mb-2">🏦 Instructions de paiement</h3>
              <p className="text-sm text-academic-700 whitespace-pre-line">{paymentInstructions}</p>
            </div>
          )}
        </div>

        {/* Description */}
        {program.description && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
            <h2 className="text-xl font-bold text-academic-900 mb-4">وصف البرنامج</h2>
            <div className="prose max-w-none text-academic-700 leading-relaxed">
              <p>{program.description}</p>
            </div>
          </div>
        )}

        {/* Modules Section */}
        {program.modules && program.modules.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8 mb-8">
            <h2 className="text-xl font-bold text-academic-900 mb-6">محتوى البرنامج</h2>

            {canViewFullContent ? (
              <div className="space-y-4">
                {program.modules.map((mod: any, idx: number) => (
                  <div key={mod.id} className="border border-academic-100 rounded-lg overflow-hidden">
                    <div className="bg-academic-50 px-6 py-4 flex justify-between items-center">
                      <h3 className="font-semibold text-academic-900">وحدة {idx + 1}: {mod.title}</h3>
                      <span className="text-sm text-academic-500">{mod.lessons?.length || 0} دروس</span>
                    </div>
                    {mod.lessons && mod.lessons.length > 0 && (
                      <ul className="divide-y divide-academic-100">
                        {mod.lessons.map((lesson: any) => (
                          <li key={lesson.id} className="px-6 py-3 flex items-center gap-3 hover:bg-academic-50 transition cursor-pointer">
                            <span className="text-emerald-500 text-lg">▶</span>
                            <span className="text-sm text-academic-700">{lesson.title}</span>
                            {isFreeProgram && (
                              <span className="mr-auto text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                مجاني
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div>
                {!isLoggedIn ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-4">🔒</p>
                    <p className="text-academic-600 mb-2">تسجيل الدخول مطلوب لعرض المحتوى</p>
                    <p className="text-sm text-gray-400 mb-6">سجّل أو تسجل دخولك للوصول إلى تفاصيل هذا البرنامج</p>
                    <Link
                      href="/login?redirect=/programs/"
                      className="inline-block bg-academic-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-academic-800 transition"
                    >
                      تسجيل الدخول
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {program.modules.slice(0, 1).map((mod: any, idx: number) => (
                      <div key={mod.id} className="border border-academic-100 rounded-lg p-6 opacity-60">
                        <div className="flex justify-between items-center">
                          <h3 className="font-semibold text-academic-900">وحدة {idx + 1}: {mod.title}</h3>
                          <span className="text-sm text-academic-500">{mod.lessons?.length || 0} دروس</span>
                        </div>
                        <p className="mt-3 text-sm text-gray-500">
                          🔒 Contenu verrouillé — inscrivez-vous et attendez la validation du paiement pour accéder au programme.
                        </p>
                      </div>
                    ))}
                    {program.modules.length > 1 && (
                      <p className="text-center text-sm text-gray-400 py-4">
                        +{program.modules.length - 1} وحدة أخرى متاحة بعد الاشتراك
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Reviews */}
        {program.reviews && program.reviews.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-academic-100 p-8">
            <h2 className="text-xl font-bold text-academic-900 mb-6">تقييمات الطلاب</h2>
            <div className="space-y-4">
              {program.reviews.filter((r: any) => r.isApproved).slice(0, 5).map((review: any) => (
                <div key={review.id} className="border border-academic-100 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-semibold text-academic-900">
                      {review.user?.firstName} {review.user?.lastName}
                    </div>
                    <div className="flex gap-1 text-yellow-400">
                      {[...Array(review.rating)].map((_: any, i: number) => <span key={i}>★</span>)}
                    </div>
                  </div>
                  {review.review && <p className="text-academic-600 text-sm">{review.review}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
