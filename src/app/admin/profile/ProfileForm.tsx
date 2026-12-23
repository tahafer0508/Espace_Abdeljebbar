'use client';

import { useState, useEffect, useRef } from 'react';

export default function ProfileForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({
    academicTitle: '',
    specialization: '',
    yearsOfExperience: '',
    profileImage: '',
    bibliography: '',
    shortBio: '',
    longBio: '',
  });

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        const p = data.profile || {};
        setProfile({
          academicTitle: p.academicTitle || '',
          specialization: p.specialization || '',
          yearsOfExperience: p.yearsOfExperience != null ? String(p.yearsOfExperience) : '',
          profileImage: p.profileImage || '',
          bibliography: p.bibliography || '',
          shortBio: p.shortBio || '',
          longBio: p.longBio || '',
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setMessage(null);
    const form = new FormData();
    form.append('image', file);
    form.append('target', 'images');
    try {
      const res = await fetch('/api/upload-image', { method: 'POST', body: form });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Échec de l’upload');
      setProfile((prev) => ({ ...prev, profileImage: data.url }));
      setMessage({ type: 'ok', text: 'Photo envoyée ✅ — n’oubliez pas de cliquer sur « Enregistrer » pour la mettre en ligne.' });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          academicTitle: profile.academicTitle,
          specialization: profile.specialization,
          yearsOfExperience: profile.yearsOfExperience,
          profileImage: profile.profileImage,
          bibliography: profile.bibliography,
          shortBio: profile.shortBio,
          longBio: profile.longBio,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Erreur de sauvegarde');
      setProfile((prev) => ({ ...prev, ...data.profile }));
      setMessage({ type: 'ok', text: 'Profil enregistré ✅' });
      setTimeout(() => setMessage(null), 4000);
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-academic-500 py-4">Chargement...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            message.type === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Photo */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-academic-950 mb-4">📸 Photo du professeur</h2>
        <div className="flex items-center gap-5">
          {profile.profileImage ? (
            <img
              src={profile.profileImage}
              alt="Photo"
              className="w-24 h-24 rounded-full object-cover border-2 border-academic-200"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-academic-100 flex items-center justify-center text-academic-400 text-sm">
              Pas de photo
            </div>
          )}
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
              className="text-sm text-gray-600 file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-academic-50 file:text-academic-700 hover:file:bg-academic-100 file:cursor-pointer"
            />
            {uploading && <p className="text-xs text-gray-400">Upload en cours...</p>}
            {profile.profileImage && (
              <button
                type="button"
                onClick={() => setProfile((prev) => ({ ...prev, profileImage: '' }))}
                className="text-xs text-red-500 hover:underline"
              >
                Retirer la photo
              </button>
            )}
            <p className="text-xs text-gray-400">PNG, JPEG, WEBP ou GIF — 20 Mo max.</p>
          </div>
        </div>
      </div>

      {/* Years + titles */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-academic-950">🎓 Informations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre académique</label>
            <input
              value={profile.academicTitle}
              onChange={(e) => setProfile({ ...profile, academicTitle: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm"
              placeholder="أستاذ باحث"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Spécialité</label>
            <input
              value={profile.specialization}
              onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm"
              placeholder="علوم اللغة والتربية"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Années d&apos;expérience</label>
            <input
              type="number"
              min="0"
              value={profile.yearsOfExperience}
              onChange={(e) => setProfile({ ...profile, yearsOfExperience: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm"
              placeholder="15"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Bio courte (affichée en haut de la page d&apos;accueil)</label>
          <textarea
            rows={3}
            value={profile.shortBio}
            onChange={(e) => setProfile({ ...profile, shortBio: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Bio détaillée / Présentation complète (affichée sous forme de paragraphes en bas)</label>
          <textarea
            rows={6}
            value={profile.longBio}
            onChange={(e) => setProfile({ ...profile, longBio: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm"
            placeholder="Écrivez la biographie détaillée de l'professeur. Chaque saut de ligne créera un nouveau paragraphe."
          />
        </div>
      </div>

      {/* Bibliography */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-academic-950 mb-4">📚 Bibliographie</h2>
        <textarea
          rows={8}
          value={profile.bibliography}
          onChange={(e) => setProfile({ ...profile, bibliography: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500 text-sm font-mono"
          placeholder={'Une ligne par entrée :\n• Titre (année, éditeur/revue)'}
        />
        <p className="text-xs text-gray-400 mt-1">Chaque ligne devient une entrée dans la section « Bibliographie » de la page d&apos;accueil.</p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-academic-900 text-white px-6 py-2.5 rounded-lg hover:bg-academic-800 disabled:opacity-50 text-sm font-semibold"
      >
        {saving ? 'Enregistrement...' : 'Enregistrer le profil'}
      </button>
    </form>
  );
}
