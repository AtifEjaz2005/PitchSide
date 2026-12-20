import { useEffect, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Mail, MapPin, Phone, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PLAYER_POSITIONS } from '../../utils/roles';
import { resolveMediaUrl } from '../../utils/media';
import {
  getMyInvitationsRequest,
  updateProfileRequest,
  uploadAvatarRequest,
} from '../../services/userService';
import { respondInvitationRequest } from '../../services/teamService';

const ProfilePage = () => {
  const { user, refreshUser, hasRole } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.profile?.age || '',
    position: user?.profile?.position || '',
    bio: user?.profile?.bio || '',
    phone: user?.profile?.phone || '',
    city: user?.profile?.city || '',
    avatarUrl: user?.profile?.avatarUrl || '',
    companyName: user?.profile?.companyName || '',
    website: user?.profile?.website || '',
  });
  const [invitations, setInvitations] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchInvitations = async () => {
    try {
      const res = await getMyInvitationsRequest();
      setInvitations(res.data.invitations || []);
    } catch {
      setInvitations([]);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    setSaving(true);
    try {
      await updateProfileRequest(form);
      await refreshUser();
      setMsg('Profile updated and saved to MongoDB.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadAvatarRequest(file);
      setForm((prev) => ({ ...prev, avatarUrl: res.data.user.profile.avatarUrl }));
      await refreshUser();
      setMsg('Profile picture uploaded!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleInviteDecision = async (teamId, invitationId, decision) => {
    try {
      await respondInvitationRequest(teamId, invitationId, decision);
      await fetchInvitations();
      setMsg(`Team invitation ${decision}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update invitation.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h1 className="text-xl font-bold text-white mb-5">Edit Your Profile</h1>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {msg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        <div className="mb-6 flex items-center gap-4">
          <div className="h-20 w-20 rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center">
            {form.avatarUrl ? (
              <img src={resolveMediaUrl(form.avatarUrl)} alt={form.name} className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-slate-500" />
            )}
          </div>
          <div>
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/60 cursor-pointer transition">
              <Camera className="h-4 w-4 text-emerald-400" />
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <p className="mt-1.5 text-xs text-slate-500">JPG, PNG or WEBP (max 2 MB)</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">Age</label>
              <input
                type="number"
                min={10}
                max={70}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="e.g., 21"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">Position</label>
              <select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Not specified</option>
                {PLAYER_POSITIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g., Wah Cantt"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+92 300 0000000"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-slate-400">Avatar Image URL</label>
              <input
                type="text"
                value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                placeholder="https://... or uploaded file"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {hasRole('sponsor') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
              <div>
                <label className="mb-1 block text-xs uppercase text-slate-400">Sponsor Company</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-slate-400">Website</label>
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs uppercase text-slate-400">Player / Personal Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell scouts, managers, and fans about your play style..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 h-fit">
        <div className="flex items-center gap-2 mb-4">
          <Mail className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-white">Team Invitations</h2>
        </div>

        {invitations.length === 0 ? (
          <p className="text-sm text-slate-400">No pending team invitations right now.</p>
        ) : (
          <div className="space-y-3">
            {invitations.map((inv) => (
              <div key={inv.invitationId} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="font-semibold text-white">{inv.teamName}</p>
                <p className="text-xs text-slate-400 mt-0.5">{inv.city || 'Local League Team'}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleInviteDecision(inv.teamId, inv.invitationId, 'accepted')}
                    className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleInviteDecision(inv.teamId, inv.invitationId, 'rejected')}
                    className="flex-1 rounded-lg border border-slate-700 py-1.5 text-xs font-medium text-slate-300 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
