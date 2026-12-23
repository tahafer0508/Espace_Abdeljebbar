'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function EditPublicationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [form, setForm] = useState({
    title: '',
    abstract: '',
    content: '',
    type: 'ARTICLE',
    status: 'DRAFT',
    keywords: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/publications/${id}`)
      .then(res => res.json())
      .then(data => {
        setForm({
          title: data.title || '',
          abstract: data.abstract || '',
          content: data.content || '',
          type: data.type || 'ARTICLE',
          status: data.status || 'DRAFT',
          keywords: data.keywords || '',
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch(`/api/publications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      alert('✅ Publication modifiée avec succès');
      router.push('/admin/publications');
    } catch {
      alert('❌ Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-700">← Retour</button>
        <h1 className="text-2xl font-bold text-academic-950">Modifier la publication</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre *</label>
            <input name="title" value={form.title} onChange={handleChange} required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select name="type" value={form.type} onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="ARTICLE">Article</option>
                <option value="BOOK">Livre</option>
                <option value="RESEARCH_PAPER">Recherche</option>
                <option value="THESIS">Thèse</option>
                <option value="CONFERENCE_PAPER">Conférence</option>
                <option value="REPORT">Rapport</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select name="status" value={form.status} onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Résumé</label>
            <textarea name="abstract" value={form.abstract} onChange={handleChange} rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contenu complet</label>
            <textarea name="content" value={form.content} onChange={handleChange} rows={12}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mots-clés (séparés par des virgules)</label>
            <input name="keywords" value={form.keywords} onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500" />
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t">
            <button type="button" onClick={() => router.back()}
              className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
            <button type="submit" disabled={saving}
              className="bg-academic-900 text-white px-6 py-2 rounded-lg hover:bg-academic-800 disabled:opacity-50">
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
