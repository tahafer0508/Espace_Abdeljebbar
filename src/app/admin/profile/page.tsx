import ProfileForm from './ProfileForm';

export const dynamic = 'force-dynamic';

export default function AdminProfilePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-academic-950 mb-6">الملف الشخصي للأستاذ</h1>
      <p className="text-gray-500 mb-6 text-sm">
        Gérez la photo, la bibliographie et le nombre d&apos;années d&apos;expérience du professeur.
      </p>
      <ProfileForm />
    </div>
  );
}
