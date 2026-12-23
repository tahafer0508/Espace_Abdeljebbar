import prisma from '@/lib/prisma';
import PendingPayments from '@/components/PendingPayments';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const stats = await Promise.all([
    prisma.user.count(),
    prisma.publication.count(),
    prisma.program.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
  ]);

  const pendingCount = stats[4];

  return (
    <div>
      <h1 className="text-3xl font-bold text-academic-950 mb-8">مرحباً بك في لوحة الإدارة</h1>

      {/* Alerte validations en attente */}
      {pendingCount > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <p className="text-red-700 text-sm font-semibold">
            ⚠️ {pendingCount} inscription(s) payante(s) en attente de validation — cliquez pour
            dérouler la liste ci-dessous.
          </p>
          <a href="#pending-payments" className="text-red-700 text-xs underline whitespace-nowrap">
            Voir
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium mb-2">إجمالي المستخدمين</h3>
          <p className="text-3xl font-bold text-academic-950">{stats[0]}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium mb-2">المنشورات</h3>
          <p className="text-3xl font-bold text-academic-950">{stats[1]}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium mb-2">البرامج التعليمية</h3>
          <p className="text-3xl font-bold text-academic-950">{stats[2]}</p>
        </div>
        <div
          className={`p-6 rounded-xl shadow-sm border ${
            pendingCount > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'
          }`}
        >
          <h3 className="text-sm font-medium mb-2 text-gray-500">
            Inscriptions en attente
          </h3>
          <p className={`text-3xl font-bold ${pendingCount > 0 ? 'text-red-600' : 'text-academic-950'}`}>
            {pendingCount}
          </p>
        </div>
      </div>

      {/* Validations des inscriptions payantes */}
      <div id="pending-payments" className="mb-8">
        <PendingPayments />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-academic-950 mb-4">آخر النشاطات</h2>
        <p className="text-gray-500">
          Les dernières validations d'inscriptions et opérations récentes s'affichent ici.
        </p>
      </div>
    </div>
  );
}
