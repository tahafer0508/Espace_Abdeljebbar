'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PublicationForm from '@/components/PublicationForm';

interface Publication {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
}

export default function PublicationsPage() {
  const router = useRouter();
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    try {
      const response = await fetch('/api/publications');
      const data = await response.json();
      setPublications(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const deletePublication = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) return;

    try {
      await fetch(`/api/publications/${id}`, { method: 'DELETE' });
      setPublications(publications.filter(p => p.id !== id));
      alert('✅ Supprimé avec succès');
    } catch (error) {
      alert('❌ Erreur lors de la suppression');
    }
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-academic-950">Gestion des publications</h1>
        <PublicationForm onSuccess={fetchPublications} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Titre</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Type</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Statut</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {publications.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Aucune publication. Cliquez sur "+ Nouveau" pour en créer une.
                </td>
              </tr>
            ) : (
              publications.map((pub) => (
                <tr key={pub.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{pub.title}</td>
                  <td className="px-6 py-4 capitalize">{pub.type.replace('_', ' ')}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      pub.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                      pub.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'
                    }`}>
                      {pub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(pub.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => router.push(`/admin/publications/${pub.id}`)} className="text-blue-600 hover:text-blue-800 ml-3">Modifier</button>
                    <button onClick={() => deletePublication(pub.id)} className="text-red-600 hover:text-red-800">Supprimer</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
