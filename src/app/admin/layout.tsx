'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (
      session?.user &&
      String(session.user.status).toUpperCase() !== 'ACTIVE'
    ) {
      // Compte désactivé / suspendu / banni : on expulse immédiatement
      router.push('/login');
    } else if (
      session?.user?.role !== 'SUPER_ADMIN' &&
      session?.user?.role !== 'ADMIN'
    ) {
      router.push('/');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-academic-950">جاري التحميل...</p>
      </div>
    );
  }

  // Compte inactif : on affiche un écran de transition (le useEffect redirige vers /login)
  if (session?.user && String(session.user.status).toUpperCase() !== 'ACTIVE') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-academic-950">تم إيقاف الحساب...</p>
      </div>
    );
  }

  if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'ADMIN')) {
    return null;
  }

  const navLinks = [
    { name: 'الرئيسية', href: '/admin', icon: '📊' },
    { name: 'الملف الشخصي', href: '/admin/profile', icon: '👤' },
    { name: 'المقالات العلمية', href: '/admin/publications', icon: '📝' },
    { name: 'البرامج', href: '/admin/programs', icon: '📚' },
    { name: 'أخبار الموقع', href: '/admin/news', icon: '📰' },
    { name: 'روابط علمية', href: '/admin/links', icon: '🔗' },
    { name: 'رسائل التواصل', href: '/admin/messages', icon: '✉️' },
    { name: 'المستخدمون', href: '/admin/users', icon: '👥' },
    { name: 'الإعدادات', href: '/admin/settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-academic-950 text-white min-h-screen fixed left-0 top-0 shadow-xl">
        <div className="p-6 border-b border-academic-800">
          <h2 className="text-xl font-bold">لوحة الإدارة</h2>
          <p className="text-academic-400 text-sm mt-1">{session.user.email}</p>
        </div>
        <nav className="px-4 py-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-academic-800 transition-colors mb-1"
            >
              <span>{link.icon}</span>
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-academic-800">
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            خروج
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow ml-64 p-8">
        {children}
      </main>
    </div>
  );
}
