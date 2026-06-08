/**
 * CustomerProfilePage
 * GET   /api/customer/portal/profile/  → CustomerSerializer
 * PATCH /api/customer/portal/profile/  → update
 *
 * Customer model fields:
 *   name, email, phone, billing_address, shipping_address,
 *   city, state, postal_code, is_active, created_at, updated_at
 */
import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, MapPin, Building, Save, Edit3, X, Calendar } from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const Field = ({ label, icon: Icon, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
      <Icon size={16} className="text-primary" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-text-secondary font-medium mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-text-primary break-words">{value || '—'}</p>
    </div>
  </div>
);

const InputField = ({ label, name, value, onChange, type = 'text', multiline = false, placeholder = '' }) => (
  <div>
    <label className="block text-sm font-semibold text-text-primary mb-1.5">{label}</label>
    {multiline ? (
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={3}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-background border border-border rounded-xl
          text-sm text-text-primary placeholder:text-text-secondary resize-none
          focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
      />
    ) : (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 bg-background border border-border rounded-xl
          text-sm text-text-primary placeholder:text-text-secondary
          focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
      />
    )}
  </div>
);

const CustomerProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState({});

  useEffect(() => {
    customerApi.getProfile()
      .then(data => {
        setProfile(data);
        setForm({
          name:             data.name             || '',
          phone:            data.phone            || '',
          billing_address:  data.billing_address  || '',
          shipping_address: data.shipping_address || '',
          city:             data.city             || '',
          state:            data.state            || '',
          postal_code:      data.postal_code      || '',
        });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await customerApi.updateProfile(form);
      setProfile(updated);
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err) {
      const data = err?.response?.data;
      const msg = data?.detail || (typeof data === 'object' ? Object.values(data)[0]?.[0] : null) || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="space-y-6 max-w-3xl">
      <div className="h-8 w-48 bg-surface rounded-xl animate-pulse" />
      <div className="bg-surface border border-border rounded-2xl p-8 space-y-4">
        {[...Array(6)].map((_, i) => <div key={i} className="h-10 bg-background rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <User size={22} />
            My Profile
          </h1>
          <p className="text-text-secondary mt-1">Manage your account information and addresses.</p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white
              rounded-xl font-semibold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
          >
            <Edit3 size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {!editing ? (
        /* ── View mode ── */
        <div className="space-y-6">
          {/* Account info card */}
          <div className="bg-surface border border-border rounded-2xl shadow-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-surface/50 flex items-center justify-between">
              <h3 className="font-bold text-text-primary">Account Information</h3>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${profile.is_active ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>
                {profile.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field icon={User}     label="Full Name"   value={profile.name} />
              <Field icon={Mail}     label="Email"       value={profile.email} />
              <Field icon={Phone}    label="Phone"       value={profile.phone} />
              <Field icon={Calendar} label="Member Since" value={new Date(profile.created_at).toLocaleDateString()} />
            </div>
          </div>

          {/* Address card */}
          <div className="bg-surface border border-border rounded-2xl shadow-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-surface/50">
              <h3 className="font-bold text-text-primary">Address Information</h3>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field icon={MapPin}   label="Shipping Address" value={profile.shipping_address} />
              <Field icon={Building} label="Billing Address"  value={profile.billing_address} />
              <Field icon={MapPin}   label="City"            value={profile.city} />
              <Field icon={MapPin}   label="State"           value={profile.state} />
              <Field icon={MapPin}   label="Postal Code"     value={profile.postal_code} />
            </div>
          </div>
        </div>
      ) : (
        /* ── Edit mode ── */
        <div className="bg-surface border border-border rounded-2xl shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-text-primary">Edit Profile</h3>
            <button
              onClick={() => setEditing(false)}
              className="p-2 rounded-xl hover:bg-background transition-colors text-text-secondary"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InputField label="Full Name"    name="name"    value={form.name}    onChange={handleChange} />
              <InputField label="Phone"        name="phone"   value={form.phone}   onChange={handleChange} type="tel" />
            </div>

            <div className="border-t border-border pt-5">
              <h4 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                <MapPin size={15} className="text-primary" />
                Shipping Address
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <InputField
                    label="Shipping Address" name="shipping_address" value={form.shipping_address}
                    onChange={handleChange} multiline placeholder="Street address, area…"
                  />
                </div>
                <InputField label="City"        name="city"        value={form.city}        onChange={handleChange} />
                <InputField label="State"       name="state"       value={form.state}       onChange={handleChange} />
                <InputField label="Postal Code" name="postal_code" value={form.postal_code} onChange={handleChange} />
              </div>
            </div>

            <div className="border-t border-border pt-5">
              <h4 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Building size={15} className="text-primary" />
                Billing Address
              </h4>
              <InputField
                label="Billing Address" name="billing_address" value={form.billing_address}
                onChange={handleChange} multiline placeholder="Same as shipping or different address…"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 px-5 py-2.5 bg-surface border border-border rounded-xl
                  text-sm font-semibold text-text-secondary hover:bg-background transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl
                  text-sm font-bold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20
                  disabled:opacity-60 disabled:pointer-events-none"
              >
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProfilePage;
