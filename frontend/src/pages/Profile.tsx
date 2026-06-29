import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  User, Mail, MapPin, Globe, Linkedin, Github, Camera,
  Save, Lock, Bell, Palette, Loader2, Plus, Trash2, FileText, Brain, Target, Eye
} from 'lucide-react';
import { userApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'preferences', label: 'Preferences', icon: Palette },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState('profile');
  const fileRef = useRef<HTMLInputElement>(null);
  const [skillInput, setSkillInput] = useState('');

  const { register, handleSubmit, watch, setValue, formState: { isDirty } } = useForm({
    defaultValues: {
      name: user?.name ?? '',
      profile: {
        headline: user?.profile?.headline ?? '',
        bio: user?.profile?.bio ?? '',
        location: user?.profile?.location ?? '',
        website: user?.profile?.website ?? '',
        linkedin: user?.profile?.linkedin ?? '',
        github: user?.profile?.github ?? '',
        skills: user?.profile?.skills ?? [],
      },
    }
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  });

  const profileMutation = useMutation({
    mutationFn: (data: any) => userApi.updateProfile(data),
    onSuccess: (res) => {
      updateUser(res.data.data.user);
      toast.success('Profile updated!');
    },
    onError: () => toast.error('Failed to update profile.'),
  });

  const avatarMutation = useMutation({
    mutationFn: (file: File) => userApi.uploadAvatar(file),
    onSuccess: (res) => {
      updateUser({ avatar: res.data.data.avatar });
      toast.success('Avatar updated!');
    },
    onError: () => toast.error('Failed to upload avatar.'),
  });

  const passwordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      authApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed. Please log in again.');
      resetPwd();
    },
    onError: () => toast.error('Incorrect current password.'),
  });

  const skills: string[] = watch('profile.skills') as string[] ?? [];

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setValue('profile.skills', [...skills, s], { shouldDirty: true });
      setSkillInput('');
    }
  }

  function removeSkill(skill: string) {
    setValue('profile.skills', skills.filter(s => s !== skill), { shouldDirty: true });
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) avatarMutation.mutate(file);
  }

  async function handlePasswordSubmit(data: any) {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("Passwords don't match"); return;
    }
    passwordMutation.mutate({ currentPassword: data.currentPassword, newPassword: data.newPassword });
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header card with avatar */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card">
        <div className="flex items-center gap-5 flex-wrap">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center overflow-hidden">
              {user?.avatar?.url
                ? <img src={user.avatar.url} alt={user.name} className="w-full h-full object-cover" />
                : <span className="text-3xl font-bold text-white">{user?.name?.charAt(0)?.toUpperCase()}</span>
              }
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={avatarMutation.isPending}
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary-500 hover:bg-primary-400 
                flex items-center justify-center transition-colors shadow-lg shadow-primary-500/30"
            >
              {avatarMutation.isPending
                ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                : <Camera className="w-3.5 h-3.5 text-white" />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="badge-primary text-xs capitalize">{user?.role}</span>
              <span className="badge text-xs bg-accent-500/15 text-accent-300 border border-accent-500/25 capitalize">
                {user?.subscription?.plan} plan
              </span>
            </div>
          </div>

          {/* Quick stats */}
          <div className="flex gap-6 text-center">
            {[
              { icon: FileText, label: 'Resumes', value: user?.stats?.resumesCreated ?? 0 },
              { icon: Brain, label: 'Interviews', value: user?.stats?.interviewsCompleted ?? 0 },
              { icon: Target, label: 'ATS Scans', value: user?.stats?.atsScans ?? 0 },
              { icon: Eye, label: 'Views', value: user?.stats?.profileViews ?? 0 },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label}>
                <p className="text-xl font-bold text-white">{value}</p>
                <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1 justify-center">
                  <Icon className="w-3 h-3" />{label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Tab nav */}
      <div className="flex gap-1 p-1 glass rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === id ? 'bg-primary-500/20 text-primary-300 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
          <div className="glass-card space-y-4">
            <h3 className="font-bold text-white">Basic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...register('name')} className="input-field pl-10 text-sm py-2" placeholder="Your name" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Headline</label>
                <input {...register('profile.headline')} className="input-field text-sm py-2"
                  placeholder="e.g. Senior Full Stack Developer" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...register('profile.location')} className="input-field pl-10 text-sm py-2" placeholder="City, Country" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Website</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...register('profile.website')} className="input-field pl-10 text-sm py-2" placeholder="yoursite.com" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">LinkedIn</label>
                <div className="relative">
                  <Linkedin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...register('profile.linkedin')} className="input-field pl-10 text-sm py-2" placeholder="linkedin.com/in/you" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">GitHub</label>
                <div className="relative">
                  <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...register('profile.github')} className="input-field pl-10 text-sm py-2" placeholder="github.com/you" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Bio</label>
              <textarea {...register('profile.bio')} rows={4}
                placeholder="Tell your professional story..."
                className="input-field text-sm resize-none w-full" />
            </div>
          </div>

          {/* Skills */}
          <div className="glass-card space-y-3">
            <h3 className="font-bold text-white">Skills</h3>
            <div className="flex gap-2">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                placeholder="Add a skill and press Enter"
                className="input-field text-sm py-2 flex-1" />
              <button onClick={addSkill} className="btn-secondary text-sm py-2 px-4">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map(s => (
                <span key={s} onClick={() => removeSkill(s)}
                  className="badge-primary text-xs flex items-center gap-1 cursor-pointer hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-colors">
                  {s} <Trash2 className="w-3 h-3" />
                </span>
              ))}
              {skills.length === 0 && <p className="text-gray-600 text-xs">No skills added yet.</p>}
            </div>
          </div>

          <button onClick={handleSubmit(d => profileMutation.mutate(d))}
            disabled={profileMutation.isPending || !isDirty}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50">
            {profileMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </motion.div>
      )}

      {/* Security tab */}
      {tab === 'security' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card space-y-5">
          <h3 className="font-bold text-white">Change Password</h3>
          <p className="text-gray-400 text-sm">After changing your password, you'll be logged out of all devices.</p>
          <div className="space-y-4">
            {[
              { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { name: 'newPassword', label: 'New Password', placeholder: 'At least 8 characters' },
              { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(({ name, label, placeholder }) => (
              <div key={name}>
                <label className="block text-xs text-gray-400 mb-1.5">{label}</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input {...regPwd(name as any, { required: true })} type="password"
                    placeholder={placeholder} className="input-field pl-10 text-sm py-2" />
                </div>
              </div>
            ))}
            <button onClick={handlePwd(handlePasswordSubmit)}
              disabled={passwordMutation.isPending}
              className="btn-primary flex items-center gap-2 text-sm">
              {passwordMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Update Password
            </button>
          </div>
        </motion.div>
      )}

      {/* Preferences tab */}
      {tab === 'preferences' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card space-y-5">
          <h3 className="font-bold text-white">Notification Preferences</h3>
          {[
            { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates and AI results via email' },
            { key: 'pushNotifications', label: 'Push Notifications', desc: 'Real-time alerts in the browser' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/5">
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked={user?.preferences?.[key as keyof typeof user.preferences] as boolean}
                  className="sr-only peer" />
                <div className="w-10 h-6 bg-gray-700 rounded-full peer peer-checked:bg-primary-500
                  peer-focus:ring-2 peer-focus:ring-primary-500/30 transition-colors after:content-['']
                  after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full
                  after:w-5 after:h-5 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
