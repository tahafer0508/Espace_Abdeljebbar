import Link from 'next/link';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let profile: any = null;
  try {
    profile = await prisma.professorProfile.findFirst();
  } catch (e) {
    // profile indisponible -> valeurs par défaut
  }

  // Programmes réels (publiés uniquement)
  let programs: any[] = [];
  try {
    programs = await prisma.program.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      take: 3,
    });
  } catch (e) {
    // programs indisponibles
  }

  // Publications réelles (publiées uniquement)
  let publications: any[] = [];
  try {
    publications = await prisma.publication.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedDate: 'desc' },
      take: 3,
    });
  } catch (e) {
    // publications indisponibles
  }

  const cardColors = [
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-purple-500 to-indigo-500',
  ];

  const years = profile?.yearsOfExperience || 15;
  const photo = profile?.profileImage || '';
  const description =
    profile?.shortBio ||
    'أستاذ باحث في علوم اللغة والتربية، مكرّس جهده لنشر المعرفة وتطوير المهارات العلمية عبر برامج تكوينية متخصصة ترقى للمستوى العالمي.';

  const longBioText =
    profile?.longBio ||
    profile?.shortBio ||
    'الدكتور عبد الجبار، باحث أكاديمي متخصص في علوم اللغة والتربية. له مسار علمي حافل بالتدريس والبحث الأكاديمي، يسعى من خلال منصته التعليمية إلى تقديم محتوى علمي رصين وتكوين أجيال متخصصة تمتلك المهارات العلمية واللغوية بأسلوب حديث ومبتكر.';

  const longBioParagraphs = longBioText
    .split('\n')
    .map((p: string) => p.trim())
    .filter(Boolean);

  const bibliography = profile?.bibliography || '';
  const bibliographyLines = bibliography
    .split('\n')
    .map((l: string) => l.trim().replace(/^•\s*/, ''))
    .filter(Boolean);

  // Stats réels
  const stats = await prisma.$transaction([
    prisma.publication.count({ where: { status: 'PUBLISHED' } }),
    prisma.program.count({ where: { status: 'PUBLISHED' } }),
    prisma.enrollment.count({ where: { status: 'ACTIVE' } }),
  ]);

  const statsList = [
    { number: `${stats[0]}+`, label: 'بحث منشور' },
    { number: String(stats[1]), label: 'برنامج تكويني' },
    { number: `${stats[2]}+`, label: 'متعلم مسجل' },
    { number: String(years), label: 'سنة خبرة' },
  ];

  return (
    <main className="flex-grow">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-academic-50 via-white to-academic-100 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-12 md:gap-16">
          <div className="md:w-1/2 text-right">
            <span className="inline-block bg-gold-100 text-gold-700 text-sm font-bold px-4 py-2 rounded-full mb-6">
              مرحباً بكم في موقعي العلمي
            </span>

            {/* Logo + name */}
            <div className="flex items-center gap-4 mb-6">
              {photo ? (
                <img
                  src={photo}
                  alt="شعار الأستاذ"
                  className="w-20 h-20 md:w-28 md:h-28 rounded-full object-cover object-top ring-4 ring-white shadow-lg flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 md:w-26 md:h-26 rounded-full bg-gradient-to-br from-academic-600 to-academic-800 flex items-center justify-center text-white text-3xl font-bold shadow-lg flex-shrink-0">
                  د
                </div>
              )}
              <h1 className="text-3xl md:text-5xl font-black text-academic-950 leading-tight">
                <span className="text-gold-600">د</span> عبد الجبار
                <br />
                <span className="text-academic-700 text-2xl md:text-3xl font-bold">
                  باحث أكاديمي ومتخصص في التربية
                </span>
              </h1>
            </div>

            {/* Bref texte */}
            <p className="text-lg md:text-xl text-academic-800 mb-4 leading-relaxed">
              {description}
            </p>

            {/* Petit lien "اقرأ المزيد" vers le bas */}
            <div className="mb-8">
              <a
                href="#about-professor"
                className="inline-flex items-center gap-1.5 text-academic-700 hover:text-gold-600 font-bold text-base transition-colors group"
              >
                <span>اقرأ المزيد عن الأستاذ</span>
                <span className="transform group-hover:translate-y-1 transition-transform">↓</span>
              </a>
            </div>

            {/* Boutons d'action principales */}
            <div className="flex flex-wrap gap-3 justify-start">
              <Link
                href="/programs"
                className="bg-emerald-600 text-white px-6 py-3.5 rounded-xl font-black text-base hover:bg-emerald-700 shadow-lg hover:shadow-xl transition-all active:scale-95"
              >
                اكتشف البرامج التعليمية
              </Link>
              <Link
                href="/register"
                className="bg-gold-500 text-academic-950 px-6 py-3.5 rounded-xl font-black text-base hover:bg-gold-600 shadow-lg hover:shadow-xl transition-all active:scale-95"
              >
                سجل الآن مجاناً
              </Link>
              <Link
                href="/publications"
                className="bg-white text-academic-700 border-2 border-academic-200 px-6 py-3.5 rounded-xl font-black text-base hover:bg-academic-50 hover:border-academic-400 transition-all"
              >
                الأبحاث والكتب
              </Link>
            </div>
          </div>

          <div className="md:w-1/2 flex justify-center">
            <div className="relative">
              {photo ? (
                <div className="w-72 h-[350px] md:w-80 md:h-[380px] bg-academic-50 rounded-3xl shadow-2xl overflow-hidden">
                  <img
                    src={photo}
                    alt="الأستاذ"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 object-top"
                  />
                </div>
              ) : (
                <div className="w-72 h-72 md:w-80 md:h-80 bg-gradient-to-br from-academic-600 to-academic-800 rounded-3xl shadow-2xl flex items-center justify-center text-white text-2xl font-bold rotate-3 hover:rotate-0 transition-transform duration-300">
                  صورة الأستاذ
                </div>
              )}
              <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-gold-400 rounded-2xl shadow-lg flex items-center justify-center text-academic-950 font-bold text-sm text-center leading-tight">
                +{years} سنة<br />خبرة
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Presentation / Biographie longue (Cadre unique) */}
      <section id="about-professor" className="py-20 bg-academic-50/50 scroll-mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-black text-academic-950 mb-3">
              السيرة الذاتية والأكاديمية
            </h2>
            <div className="w-24 h-1 bg-gold-500 mx-auto rounded-full"></div>
            <p className="mt-3 text-academic-600 text-base">نبذة مفصلة عن المسار العلمي والأكاديمي للأستاذ</p>
          </div>

          {/* Cadre Unique pour le texte long */}
          <div className="bg-white rounded-3xl shadow-lg border border-academic-100 p-8 md:p-12 text-right relative overflow-hidden">
            <div className="absolute top-0 right-0 w-3 h-full bg-gradient-to-b from-gold-500 to-academic-700"></div>
            <div className="space-y-4 text-academic-900 leading-relaxed text-lg md:text-xl font-normal">
              {longBioParagraphs.map((paragraph: string, idx: number) => (
                <p key={idx} className="text-justify">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-academic-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {statsList.map((stat, i) => (
              <div key={i}>
                <div className="text-4xl md:text-5xl font-black text-gold-400 mb-2">{stat.number}</div>
                <div className="text-academic-300 font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Preview Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-academic-950 mb-4">البرامج التعليمية</h2>
            <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full"></div>
            <p className="mt-4 text-academic-600 text-lg">برامج مصممة لكل فئة عمرية ومستوى معرفي</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {programs.map((prog, i) => {
              const isFree = String(prog.type).toUpperCase() === 'FREE';
              const priceLabel = isFree
                ? 'مجاني'
                : `${prog.price ?? ''} ${prog.currency || 'MAD'}`.trim();
              const badge = prog.level
                ? prog.level
                : prog.duration
                  ? prog.duration
                  : (prog.subtitle || prog.shortDescription || '').slice(0, 40);
              return (
                <div key={prog.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-academic-100 group">
                  <div className={`bg-gradient-to-br ${cardColors[i % cardColors.length]} p-6 text-white`}>
                    <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">{badge || 'برنامج تعليمي'}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-black text-academic-900 mb-3">{prog.title}</h3>
                    <p className="text-academic-600 mb-6 line-clamp-3">
                      {prog.shortDescription || prog.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-emerald-600">{priceLabel}</span>
                      <Link
                        href={`/programs/${prog.slug}`}
                        className="bg-academic-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-academic-800 transition-colors"
                      >
                        التفاصيل
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/programs"
              className="inline-block bg-emerald-600 text-white px-10 py-4 rounded-xl font-black text-lg hover:bg-emerald-700 shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              استكشاف كل البرامج
            </Link>
          </div>
        </div>
      </section>

      {/* Publications / Bibliographie Section (مؤلفات وبحوث الأستاذ) */}
      <section id="publications-section" className="py-20 bg-academic-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-academic-950 mb-4">
              مؤلّفات وبحوث الأستاذ
            </h2>
            <div className="w-24 h-1 bg-gold-500 mx-auto rounded-full"></div>
            <p className="mt-4 text-academic-600 text-lg max-w-2xl mx-auto">
              تصفح الإنتاج العلمي والأكاديمي للأستاذ من كتب، مقالات، وبحوث محكمة
            </p>
          </div>

          {/* Si bibliographie renseignée dans le profil, on l'affiche sous forme d'aperçu résumé */}
          {bibliographyLines.length > 0 && (
            <div className="max-w-4xl mx-auto mb-12 bg-white rounded-2xl p-6 md:p-8 border border-academic-100 shadow-sm">
              <h3 className="text-xl font-bold text-academic-900 mb-4 flex items-center gap-2">
                <span>📚</span>
                <span>أبرز المؤطرات والكتب:</span>
              </h3>
              <ul className="space-y-3">
                {bibliographyLines.map((line: string, i: number) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 bg-academic-50 rounded-xl p-3.5 border border-academic-100"
                  >
                    <span className="text-gold-600 font-bold flex-shrink-0">•</span>
                    <span className="text-academic-800 font-medium text-base leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Cartes des dernières publications publiées */}
          {publications.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {publications.map((pub, i) => {
                const typeLabels: Record<string, string> = {
                  ARTICLE: 'مقال علمي',
                  BOOK: 'كتاب',
                  RESEARCH_PAPER: 'بحث محكم',
                  THESIS: 'رسالة',
                  CONFERENCE_PAPER: 'ورقة مؤتمر',
                  REPORT: 'تقرير',
                  OTHER: 'أخرى',
                };
                const typeLabel = typeLabels[pub.type] || 'منشور';
                return (
                  <div key={pub.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-academic-100 group flex flex-col justify-between">
                    <div>
                      <div className={`bg-gradient-to-br ${cardColors[i % cardColors.length]} p-6 text-white`}>
                        <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">{typeLabel}</span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-black text-academic-900 mb-3">{pub.title}</h3>
                        <p className="text-academic-600 mb-6 line-clamp-3">{pub.abstract}</p>
                      </div>
                    </div>
                    <div className="p-6 pt-0 flex items-center justify-between border-t border-gray-50 mt-auto">
                      <span className="text-xs text-academic-500">
                        {pub.journal ? pub.journal : 'منشور أكاديمي'}
                      </span>
                      <Link
                        href={`/publications/${pub.slug}`}
                        className="bg-academic-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-academic-800 transition-colors"
                      >
                        التفاصيل
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bouton vers la page du 2ème menu /publications */}
          <div className="text-center">
            <Link
              href="/publications"
              className="inline-flex items-center gap-2 bg-academic-900 text-white px-10 py-4 rounded-xl font-black text-lg hover:bg-academic-800 shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              <span>الانتقال إلى صفحة الأبحاث والكتب الكاملة</span>
              <span>←</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
