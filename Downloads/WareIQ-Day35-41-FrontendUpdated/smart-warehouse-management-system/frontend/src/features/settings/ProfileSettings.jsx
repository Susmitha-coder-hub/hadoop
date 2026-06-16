import { useRef, useState } from 'react';
import { Camera, Clock, Hash, LogOut, Mail, Shield, Smartphone, User } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { GradientButton, SettingInput, SettingsCard, Toggle } from '../../components/settings/SettingsComponents';

const ProfileSettings = ({ profile, loading, error }) => {
  const [avatarPreview, setAvatarPreview] = useState('');
  const fileInputRef = useRef(null);
  const avatarName = encodeURIComponent(profile?.avatar_name || profile?.email || 'User');
  const avatar = avatarPreview || `https://ui-avatars.com/api/?name=${avatarName}&background=14b8a6&color=ffffff`;

  if (loading) {
    return <SettingsCard title="Account Profile" icon={User}>Loading profile from backend...</SettingsCard>;
  }

  if (error) {
    return <SettingsCard title="Account Profile" icon={User}><p className="text-sm text-rose-500">{error}</p></SettingsCard>;
  }

  const handleCameraClick = () => {
    toast.success('Opening local image picker...');
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
      toast.success('Profile picture preview updated.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <SettingsCard
        title="Account Profile"
        description="Backend account information"
        icon={User}
      >
        <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 p-1 shadow-lg shadow-primary/20">
              <div className="w-full h-full rounded-xl bg-slate-900 flex items-center justify-center overflow-hidden">
                <img
                  src={avatar}
                  alt="Profile"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
                />
              </div>
            </div>
            <button
              onClick={handleCameraClick}
              className="absolute -bottom-2 -right-2 p-2 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 text-primary hover:scale-110 transition-all z-20"
            >
              <Camera size={16} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <SettingInput label="Full Name" value={profile?.name || ''} readOnly />
            <SettingInput label="Email Address" icon={Mail} value={profile?.email || ''} readOnly />
            <SettingInput label="Role" icon={Shield} value={profile?.role || ''} readOnly />
            <SettingInput
              label="User ID"
              icon={Hash}
              value={profile?.id || ''}
              readOnly
              className="opacity-70 bg-background border border-border"
            />
          </div>
        </div>
      </SettingsCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Security & Access" icon={Shield}>
          <div className="space-y-4">
            <Toggle
              label="Two-Factor Authentication"
              description="Backend setting not configured yet"
              enabled={false}
              onChange={() => toast.error('Two-factor settings are not available from the backend yet.')}
            />
            <div className="pt-4 border-t border-border space-y-4">
              <SettingInput label="Current Password" type="password" placeholder="Password endpoint unavailable" />
              <SettingInput label="New Password" type="password" placeholder="Password endpoint unavailable" />
              <GradientButton className="w-full mt-2" onClick={() => toast.error('Password update endpoint is not available yet.')}>
                Update Password
              </GradientButton>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title="Session Management" icon={Clock}>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-xl bg-background border border-border">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <Smartphone size={20} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold">{profile?.email || 'Current user'}</div>
                <div className="text-[10px] text-text-secondary uppercase">Authenticated backend account</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-xl bg-background opacity-60">
              <div className="p-2 rounded-lg bg-surface text-text-secondary">
                <Smartphone size={20} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold">Created account</div>
                <div className="text-[10px] text-text-secondary uppercase">
                  {profile?.created_at ? new Date(profile.created_at).toLocaleString() : 'Not available'}
                </div>
              </div>
            </div>

            <button
              onClick={() => toast.error('Session revoke endpoint is not available yet.')}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-rose-500 font-bold text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
            >
              <LogOut size={16} />
              Sign Out from All Devices
            </button>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default ProfileSettings;
