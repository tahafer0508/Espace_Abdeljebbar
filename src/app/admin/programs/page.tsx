'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProgramForm from '@/components/ProgramForm';

interface Program {
  id: string;
  title: string;
  shortDescription: string;
  price: number | null;
  type: string;
  enrollmentCount: number;
  createdAt: string;
}

export default function ProgramsPage() {
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchPrograms();
  }, []);

  const deleteProgram = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce programme ?')) return;

    try {
      const response = await fetch(`/api/programs/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setPrograms(programs.filter(p => p.id !== id));
        alert('✅ Programme supprimé');
      } else {
        alert('❌ Erreur lors de la suppression');
      }
    } catch (error) {
      alert('❌ Erreur lors de la suppression');
    }
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-academic-950">Gestion des programmes</h1>
        <ProgramForm onSuccess={fetchPrograms} />
      </div>

      <div className="grid gap-4">
        {programs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
            Aucun programme. Cliquez sur "+ Nouveau" pour en créer un.
          </div>
        ) : (
          programs.map((prog) => (
            <div key={prog.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-academic-900">{prog.title}</h3>
                  <p className="text-gray-500 mt-1">{prog.shortDescription}</p>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="text-gray-500">
                      Type: <strong>{prog.type}</strong>
                    </span>
                    <span className="text-gray-500">
                      Prix: <strong className={prog.price ? 'text-emerald-600' : ''}>
                        {prog.price ? `${prog.price} MAD` : 'Gratuit'}
                      </strong>
                    </span>
                    <span className="text-gray-500">Inscrits: {prog.enrollmentCount}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => router.push(`/admin/programs/${prog.id}`)} className="text-blue-600 hover:text-blue-800 text-sm">Modifier</button>
                  <button onClick={() => deleteProgram(prog.id)} className="text-red-600 hover:text-red-800 text-sm">Supprimer</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
