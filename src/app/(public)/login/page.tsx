'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error.includes('ACCOUNT_BANNED')) {
          setError('هذا الحساب محظور (BANNED). يرجى الاتصال بالإدارة.');
        } else if (result.error.includes('ACCOUNT_SUSPENDED')) {
          setError('هذا الحساب موقوف مؤقتاً (SUSPENDED).');
        } else if (result.error.includes('ACCOUNT_INACTIVE')) {
          setError('هذا الحساب غير نشط (INACTIVE). يرجى تفعيل الحساب.');
        } else {
          setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        }
      } else {
        // Check role and redirect accordingly
        const session = await fetch('/api/auth/session').then(r => r.json());
        if (session?.user?.role === 'SUPER_ADMIN' || session?.user?.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/student/dashboard');
        }
      }
    } catch (err) {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-academic-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-academic-950 mb-6 text-center">تسجيل الدخول</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-academic-900 text-white py-3 rounded-lg font-semibold hover:bg-academic-800 transition duration-200 disabled:opacity-50"
          >
            {loading ? 'جاري التسجيل...' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
