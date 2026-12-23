import SiteSettingsForm from '@/components/SiteSettingsForm';

export default function SettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-academic-950 mb-6">إعدادات الموقع</h1>

      <div className="space-y-6">
        <SiteSettingsForm />
      </div>
    </div>
  );
}
