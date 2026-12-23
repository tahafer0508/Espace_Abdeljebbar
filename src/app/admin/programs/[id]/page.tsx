'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import QuizManager from '@/components/QuizManager';

interface Lesson {
  id: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  order: number;
  videoUrl?: string;
  isFree: boolean;
}

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  isPublished: boolean;
  lessons: Lesson[];
}

export default function EditProgramPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  // Program info state
  const [form, setForm] = useState({
    title: '', subtitle: '', description: '', type: 'FREE',
    price: '', duration: '', level: '', status: 'DRAFT',
  });
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'modules' | 'quizzes'>('info');

  // Module form
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [editModuleTitle, setEditModuleTitle] = useState('');
  const [editModuleDesc, setEditModuleDesc] = useState('');

  // New lesson form
  const [newLessonModuleId, setNewLessonModuleId] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonVideoType, setNewLessonVideoType] = useState<'youtube' | 'local'>('youtube');
  const [newLessonLocalFile, setNewLessonLocalFile] = useState<File | null>(null);
  const [uploadingLessonVideo, setUploadingLessonVideo] = useState(false);

  // Edit lesson form
  const [editingLesson, setEditingLesson] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState('');
  const [editLessonContent, setEditLessonContent] = useState('');
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState('');
  const [editLessonVideoType, setEditLessonVideoType] = useState<'youtube' | 'local'>('youtube');
  const [editLessonLocalFile, setEditLessonLocalFile] = useState<File | null>(null);
  const [uploadingEditVideo, setUploadingEditVideo] = useState(false);
  const [editLessonType, setEditLessonType] = useState('LESSON');
  const [editLessonStatus, setEditLessonStatus] = useState('DRAFT');
  const [editLessonIsFree, setEditLessonIsFree] = useState(false);

  // Fetch program data
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/programs/${id}`)
      .then(res => res.json())
      .then(data => {
        setForm({
          title: data.title || '', subtitle: data.subtitle || '',
          description: data.description || '', type: data.type || 'FREE',
          price: data.price?.toString() || '', duration: data.duration || '',
          level: data.level || '', status: data.status || 'DRAFT',
        });
        setModules(data.modules || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch(`/api/programs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: form.price ? parseFloat(form.price) : null }),
      });
      alert('✅ Programme sauvegardé !');
      router.push('/admin/programs');
    } catch {
      alert('❌ Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  // Upload video helper
  const uploadVideo = async (file: File, isEditing: boolean) => {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('displayName', file.name);
    if (isEditing) setUploadingEditVideo(true);
    else setUploadingLessonVideo(true);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        if (isEditing) { setEditLessonVideoUrl(data.url); setEditLessonVideoType('local'); }
        else { setNewLessonVideoUrl(data.url); setNewLessonVideoType('local'); }
        alert('✅ Vidéo uploadée avec succès');
      } else throw new Error(data.error || 'Upload failed');
    } catch (err) {
      alert('❌ Erreur upload: ' + (err as Error).message);
    } finally {
      if (isEditing) setUploadingEditVideo(false);
      else setUploadingLessonVideo(false);
    }
  };

  // Module CRUD
  const addModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      const res = await fetch(`/api/programs/${id}/modules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newModuleTitle, description: newModuleDesc }),
      });
      if (res.ok) {
        const mod = await res.json();
        setModules(prev => [...prev, mod]);
        setNewModuleTitle(''); setNewModuleDesc('');
      }
    } catch (error) { console.error(error); }
  };

  const updateModule = async (moduleId: string) => {
    try {
      const res = await fetch(`/api/programs/${id}/modules/${moduleId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editModuleTitle, description: editModuleDesc }),
      });
      if (res.ok) {
        setModules(prev => prev.map(m => m.id === moduleId ? { ...m, title: editModuleTitle, description: editModuleDesc } : m));
        setEditingModule(null);
      }
    } catch (error) { console.error(error); }
  };

  const deleteModule = async (moduleId: string) => {
    if (!confirm('Supprimer ce module et toutes ses leçons ?')) return;
    try {
      const res = await fetch(`/api/programs/${id}/modules/${moduleId}`, { method: 'DELETE' });
      if (res.ok) setModules(prev => prev.filter(m => m.id !== moduleId));
    } catch (error) { console.error(error); }
  };

  // Lesson CRUD
  const addLesson = async () => {
    if (!newLessonModuleId || !newLessonTitle.trim()) return;
    try {
      const res = await fetch(`/api/programs/${id}/modules/${newLessonModuleId}/lessons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newLessonTitle, content: newLessonContent,
          videoUrl: newLessonVideoUrl || null,
          videoType: newLessonVideoType === 'local' ? 'VIDEO_LOCAL' : 'VIDEO_YOUTUBE',
        }),
      });
      if (res.ok) {
        const lesson = await res.json();
        setModules(prev => prev.map(m =>
          m.id === newLessonModuleId ? { ...m, lessons: [...m.lessons, lesson] } : m
        ));
        setNewLessonTitle(''); setNewLessonContent(''); setNewLessonVideoUrl('');
        setNewLessonVideoType('youtube'); setNewLessonLocalFile(null);
      }
    } catch (error) { console.error(error); }
  };

  const startEditLesson = (lesson: Lesson, moduleId: string) => {
    const isLocal = lesson.videoUrl?.startsWith('/videos/') === true;
    setEditingLesson({ moduleId, lessonId: lesson.id });
    setEditLessonTitle(lesson.title);
    setEditLessonContent(lesson.description || '');
    setEditLessonVideoUrl(lesson.videoUrl || '');
    setEditLessonVideoType(isLocal ? 'local' : 'youtube');
    setEditLessonType(lesson.type);
    setEditLessonStatus(lesson.status);
    setEditLessonIsFree(lesson.isFree);
    setEditLessonLocalFile(null);
  };

  const saveLesson = async () => {
    if (!editingLesson) return;
    try {
      const res = await fetch(`/api/programs/${id}/modules/${editingLesson.moduleId}/lessons/${editingLesson.lessonId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editLessonTitle, content: editLessonContent,
          videoUrl: editLessonVideoUrl || null,
          videoType: editLessonVideoType === 'local' ? 'VIDEO_LOCAL' : 'VIDEO_YOUTUBE',
          type: editLessonType, status: editLessonStatus, isFree: editLessonIsFree,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setModules(prev => prev.map(m =>
          m.id === editingLesson.moduleId ? {
            ...m,
            lessons: m.lessons.map(l => l.id === editingLesson.lessonId ? updated : l),
          } : m
        ));
        setEditingLesson(null);
      }
    } catch (error) { console.error(error); }
  };

  const deleteLesson = async (moduleId: string, lessonId: string) => {
    if (!confirm('Supprimer cette leçon ?')) return;
    try {
      const res = await fetch(`/api/programs/${id}/modules/${moduleId}/lessons/${lessonId}`, { method: 'DELETE' });
      if (res.ok) {
        setModules(prev => prev.map(m =>
          m.id === moduleId ? { ...m, lessons: m.lessons.filter(l => l.id !== lessonId) } : m
        ));
      }
    } catch (error) { console.error(error); }
  };

  if (loading) return <div className="text-center py-8 text-academic-600">Chargement...</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-700">← Retour</button>
        <h1 className="text-2xl font-bold text-academic-950">Modifier le programme</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button onClick={() => setActiveTab('info')}
          className={`px-4 py-2 font-medium ${activeTab === 'info' ? 'border-b-2 border-academic-600 text-academic-600' : 'text-gray-500'}`}>
          Informations générales
        </button>
        <button onClick={() => setActiveTab('modules')}
          className={`px-4 py-2 font-medium ${activeTab === 'modules' ? 'border-b-2 border-academic-600 text-academic-600' : 'text-gray-500'}`}>
          Modules & Leçons ({modules.length})
        </button>
        <button onClick={() => setActiveTab('quizzes')}
          className={`px-4 py-2 font-medium ${activeTab === 'quizzes' ? 'border-b-2 border-academic-600 text-academic-600' : 'text-gray-500'}`}>
          📝 Quiz
        </button>
      </div>

      {/* Info Tab */}
      {activeTab === 'info' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Titre *</label>
              <input name="title" value={form.title} onChange={handleFormChange} required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-academic-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sous-titre</label>
              <input name="subtitle" value={form.subtitle} onChange={handleFormChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea name="description" value={form.description} onChange={handleFormChange} rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select name="type" value={form.type} onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                  <option value="FREE">Gratuit</option>
                  <option value="PAID">Payant</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                <select name="status" value={form.status} onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                  <option value="DRAFT">Brouillon</option>
                  <option value="PUBLISHED">Publié</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Durée</label>
                <input name="duration" value={form.duration} onChange={handleFormChange}
                  placeholder="Ex: 12 semaines" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Niveau</label>
                <input name="level" value={form.level} onChange={handleFormChange}
                  placeholder="Ex: Débutant" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
            </div>
            {form.type === 'PAID' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prix (MAD)</label>
                <input name="price" type="number" value={form.price} onChange={handleFormChange}
                  placeholder="0" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
            )}
            <div className="flex justify-end pt-4 border-t">
              <button type="submit" disabled={saving}
                className="bg-academic-900 text-white px-6 py-2 rounded-lg hover:bg-academic-800 disabled:opacity-50">
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modules Tab */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          {/* Add Module */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">Ajouter un module</h2>
            <div className="space-y-3">
              <input value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)}
                placeholder="Titre du module *" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              <textarea value={newModuleDesc} onChange={e => setNewModuleDesc(e.target.value)}
                placeholder="Description du module" rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              <button onClick={addModule} disabled={!newModuleTitle.trim()}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                + Ajouter le module
              </button>
            </div>
          </div>

          {/* Modules List */}
          {modules.map((mod, idx) => (
            <div key={mod.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Module header */}
              <div className="bg-academic-50 px-6 py-4 flex justify-between items-center">
                {editingModule === mod.id ? (
                  <div className="flex-1 space-y-2">
                    <input value={editModuleTitle} onChange={e => setEditModuleTitle(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg" placeholder="Titre du module" />
                    <textarea value={editModuleDesc} onChange={e => setEditModuleDesc(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg" placeholder="Description" rows={2} />
                    <div className="flex gap-2">
                      <button onClick={() => updateModule(mod.id)} className="text-emerald-600 text-sm font-semibold">✓ Sauvegarder</button>
                      <button onClick={() => setEditingModule(null)} className="text-gray-500 text-sm">Annuler</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="text-sm text-gray-400 mr-2">Module {idx + 1}</span>
                      <span className="font-semibold text-academic-900">{mod.title}</span>
                      <span className={`ml-3 text-xs px-2 py-0.5 rounded-full ${mod.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        {mod.isPublished ? 'Publié' : 'Brouillon'}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingModule(mod.id); setEditModuleTitle(mod.title); setEditModuleDesc(mod.description || ''); }}
                        className="text-blue-600 hover:text-blue-800 text-sm">Modifier</button>
                      <button onClick={() => deleteModule(mod.id)}
                        className="text-red-600 hover:text-red-800 text-sm">Supprimer</button>
                    </div>
                  </>
                )}
              </div>

              {/* Lessons */}
              <div className="divide-y divide-gray-100">
                {mod.lessons.length === 0 ? (
                  <p className="px-6 py-4 text-sm text-gray-400 italic">Aucune leçon dans ce module</p>
                ) : (
                  mod.lessons.map((lesson, lIdx) => (
                    <div key={lesson.id}>
                      {editingLesson?.lessonId === lesson.id ? (
                        <div className="px-6 py-4 bg-academic-50 space-y-3">
                          <input value={editLessonTitle} onChange={e => setEditLessonTitle(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg" placeholder="Titre *" />
                          <textarea value={editLessonContent} onChange={e => setEditLessonContent(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg" placeholder="Contenu (HTML)" rows={3} />
                          <div className="flex flex-wrap gap-2 items-center">
                            <select value={editLessonVideoType}
                              onChange={e => setEditLessonVideoType(e.target.value as 'youtube' | 'local')}
                              className="px-3 py-2 border rounded-lg text-sm">
                              <option value="youtube">YouTube/Vimeo</option>
                              <option value="local">Vidéo locale</option>
                            </select>
                            {editLessonVideoType === 'youtube' ? (
                              <input value={editLessonVideoUrl} onChange={e => setEditLessonVideoUrl(e.target.value)}
                                className="flex-1 min-w-[200px] px-3 py-2 border rounded-lg text-sm"
                                placeholder="URL YouTube ou Vimeo" />
                            ) : (
                              <div className="flex-1 flex items-center gap-2">
                                <input type="file" accept="video/mp4,video/webm,video/ogg"
                                  onChange={e => setEditLessonLocalFile(e.currentTarget.files?.[0] || null)}
                                  className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200" />
                                {uploadingEditVideo && <span className="text-xs text-gray-500 animate-pulse">Upload...</span>}
                              </div>
                            )}
                            {editLessonVideoType === 'local' && editLessonLocalFile && !uploadingEditVideo && (
                              <button onClick={() => editLessonLocalFile && uploadVideo(editLessonLocalFile, true)}
                                className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-emerald-700 transition">
                                ⬆ Upload
                              </button>
                            )}
                          </div>
                          {editLessonVideoUrl && editLessonVideoType === 'youtube' && (
                            <p className="text-xs text-gray-400">💡 Pour les vidéos locales, téléchargez le fichier puis cliquez sur "Upload"</p>
                          )}
                          <div className="flex flex-wrap gap-3 items-center">
                            <select value={editLessonType} onChange={e => setEditLessonType(e.target.value)}
                              className="px-3 py-2 border rounded-lg text-sm">
                              <option value="LESSON">Leçon</option>
                              <option value="VIDEO">Vidéo</option>
                              <option value="QUIZ">Quiz</option>
                            </select>
                            <select value={editLessonStatus} onChange={e => setEditLessonStatus(e.target.value)}
                              className="px-3 py-2 border rounded-lg text-sm">
                              <option value="DRAFT">Brouillon</option>
                              <option value="PUBLISHED">Publié</option>
                            </select>
                            <label className="flex items-center gap-1 text-sm">
                              <input type="checkbox" checked={editLessonIsFree} onChange={e => setEditLessonIsFree(e.target.checked)} />
                              Gratuit
                            </label>
                            <button onClick={saveLesson}
                              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700">
                              ✓ Sauvegarder
                            </button>
                            <button onClick={() => setEditingLesson(null)}
                              className="text-gray-500 text-sm hover:text-gray-700">Annuler</button>
                          </div>
                        </div>
                      ) : (
                        <div className="px-6 py-3 flex items-center justify-between hover:bg-gray-50">
                          <div className="flex items-center gap-3">
                            <span className="text-gray-400 text-sm">#{lIdx + 1}</span>
                            <span className="text-sm font-medium text-academic-900">{lesson.title}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${lesson.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {lesson.status === 'PUBLISHED' ? 'Publiée' : 'Brouillon'}
                            </span>
                            {lesson.isFree && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Gratuit</span>}
                            {lesson.videoUrl && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">🎬 Vidéo</span>}
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => startEditLesson(lesson, mod.id)}
                              className="text-blue-600 hover:text-blue-800 text-sm">Modifier</button>
                            <button onClick={() => deleteLesson(mod.id, lesson.id)}
                              className="text-red-600 hover:text-red-800 text-sm">Supprimer</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Add lesson section */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 space-y-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ajouter une leçon</p>
                <div className="flex flex-wrap gap-3">
                  <select value={newLessonModuleId === mod.id ? mod.id : ''}
                    onChange={e => { if (e.target.value) setNewLessonModuleId(mod.id); }}
                    className="px-3 py-2 border rounded-lg text-sm min-w-[140px]">
                    <option value="">— Sélectionner —</option>
                    {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                  <input value={newLessonTitle} onChange={e => setNewLessonTitle(e.target.value)}
                    placeholder="Titre de la leçon *" className="flex-1 min-w-[180px] px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div className="flex flex-wrap gap-3 items-center">
                  <select value={newLessonVideoType}
                    onChange={e => setNewLessonVideoType(e.target.value as 'youtube' | 'local')}
                    className="px-3 py-2 border rounded-lg text-sm">
                    <option value="youtube">YouTube/Vimeo</option>
                    <option value="local">Vidéo locale</option>
                  </select>
                  {newLessonVideoType === 'youtube' ? (
                    <input value={newLessonVideoUrl} onChange={e => setNewLessonVideoUrl(e.target.value)}
                      placeholder="URL YouTube ou Vimeo (optionnel)"
                      className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                  ) : (
                    <div className="flex-1 flex items-center gap-2">
                      <input type="file" accept="video/mp4,video/webm,video/ogg"
                        onChange={e => setNewLessonLocalFile(e.currentTarget.files?.[0] || null)}
                        className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200" />
                      {uploadingLessonVideo && <span className="text-xs text-gray-500 animate-pulse">Upload...</span>}
                    </div>
                  )}
                  {newLessonVideoType === 'local' && newLessonLocalFile && !uploadingLessonVideo && (
                    <button onClick={() => newLessonLocalFile && uploadVideo(newLessonLocalFile, false)}
                      className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-emerald-700 transition">
                      ⬆ Upload
                    </button>
                  )}
                  <button onClick={addLesson} disabled={!newLessonModuleId || !newLessonTitle.trim()}
                    className="bg-academic-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-academic-700 disabled:opacity-50">
                    + Ajouter
                  </button>
                </div>
                {newLessonVideoUrl && newLessonVideoType === 'youtube' && (
                  <p className="text-xs text-gray-400">💡 Pour les vidéos locales, téléchargez le fichier puis cliquez sur "Upload"</p>
                )}
              </div>
            </div>
          ))}

          {modules.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-400">
              Aucun module. Ajoutez votre premier module ci-dessus.
            </div>
          )}
        </div>
      )}
      {/* Quiz Tab */}
      {activeTab === 'quizzes' && (
        <div>
          <QuizManager programId={id} />
        </div>
      )}
    </div>
  );
}
