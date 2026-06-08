import React, { useEffect, useState } from 'react';
import {
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import supplierApi from '../../services/supplierApi';

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
      <Icon size={15} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">{label}</p>
      <p className="text-sm text-text-primary mt-0.5 break-words">{value || '—'}</p>
    </div>
  </div>
);

const SupplierProfilePage = () => {
  const { user } = useSelector(state => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supplierApi.getProfile()
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const supplier = profile?.supplier || {};

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Profile</h1>
        <p className="text-sm text-text-secondary mt-1">Your supplier account details.</p>
      </div>

      {/* User card */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-5 pb-5 border-b border-border">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
            <User size={26} />
          </div>
          <div>
            <p className="text-lg font-bold text-text-primary">{user?.name || profile?.name || '—'}</p>
            <div className="flex items-center gap-2 mt-1">
              <Shield size={12} className="text-primary" />
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Supplier</span>
            </div>
          </div>
        </div>
        <InfoRow icon={Mail}   label="Email"    value={user?.email || profile?.email} />
        <InfoRow icon={User}   label="Name"     value={user?.name  || profile?.name} />
      </div>

      {/* Supplier company card */}
      {(supplier.name || supplier.company_name) && (
        <div className="bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-text-primary flex items-center gap-2 mb-4">
            <Building2 size={17} className="text-primary" />
            Company Details
          </h2>
          <InfoRow icon={Building2} label="Company"       value={supplier.name || supplier.company_name} />
          <InfoRow icon={Mail}      label="Contact Email" value={supplier.contact_email} />
          <InfoRow icon={Phone}     label="Phone"         value={supplier.phone} />
          <InfoRow icon={MapPin}    label="Address"       value={supplier.address} />
          <InfoRow icon={Globe}     label="Website"       value={supplier.website} />
        </div>
      )}

      {!supplier.name && !supplier.company_name && (
        <div className="bg-surface border border-border rounded-2xl p-6 text-center">
          <Building2 size={36} className="mx-auto text-border mb-3" />
          <p className="text-text-secondary text-sm">No company details available. Contact your administrator.</p>
        </div>
      )}
    </div>
  );
};

export default SupplierProfilePage;
