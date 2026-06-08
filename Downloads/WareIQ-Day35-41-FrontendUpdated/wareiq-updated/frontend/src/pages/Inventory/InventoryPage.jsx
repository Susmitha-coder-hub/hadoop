import { useEffect, useState, useCallback, useRef } from 'react';
import { Package, Plus, Search, AlertTriangle, Edit2, Trash2, X, ChevronDown, Filter } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import TableWrapper from '../../components/ui/TableWrapper';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { wareiqApi } from '../../services/wareiqApi';

const EMPTY_FORM = {
  name: '', sku: '', category: '', unit_price: '', quantity: '',
  reorder_level: '', barcode: '', bin_location: '', zone: '',
  aisle: '', row: '', status: 'In Stock', expiry_date: '', supplier: '',
};

// ─── Field-level validation rules (Day 38) ───────────────────────────────────
function validateForm(form, existingProducts, editId) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Product name is required.';
  if (!form.sku.trim()) {
    errors.sku = 'SKU is required.';
  } else {
    // Day 37: duplicate SKU prevention
    const dup = existingProducts.find(
      p => p.sku?.toLowerCase() === form.sku.trim().toLowerCase() && p.id !== editId
    );
    if (dup) errors.sku = `SKU "${form.sku.trim()}" already exists (Product: ${dup.name}).`;
  }
  if (form.unit_price !== '' && (isNaN(form.unit_price) || parseFloat(form.unit_price) < 0))
    errors.unit_price = 'Must be a non-negative number.';
  if (form.quantity !== '' && (isNaN(form.quantity) || parseInt(form.quantity) < 0))
    errors.quantity = 'Must be a non-negative integer.';
  if (form.reorder_level !== '' && (isNaN(form.reorder_level) || parseInt(form.reorder_level) < 0))
    errors.reorder_level = 'Must be a non-negative integer.';
  return errors;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-xs text-danger mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{msg}</p>;
}

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');  // Day 40
  const [filterZone, setFilterZone] = useState('All');          // Day 40
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});           // Day 38
  const [saving, setSaving] = useState(false);
  const [submitLocked, setSubmitLocked] = useState(false);      // Day 37
  const [serverError, setServerError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const saveRef = useRef(false);                                  // Day 37: prevent double-submit

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, sups] = await Promise.all([
        wareiqApi.products(),
        wareiqApi.suppliers().catch(() => []),
      ]);
      setProducts(Array.isArray(prods) ? prods : prods?.results || []);
      setSuppliers(Array.isArray(sups) ? sups : sups?.results || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditProduct(null); setForm(EMPTY_FORM);
    setFieldErrors({}); setServerError(''); setSubmitLocked(false);
    setShowModal(true);
  };
  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name || '', sku: p.sku || '', category: p.category || '',
      unit_price: p.unit_price || '', quantity: p.quantity || '',
      reorder_level: p.reorder_level || '', barcode: p.barcode || '',
      bin_location: p.bin_location || '', zone: p.zone || '',
      aisle: p.aisle || '', row: p.row || '', status: p.status || 'In Stock',
      expiry_date: p.expiry_date || '', supplier: p.supplier || '',
    });
    setFieldErrors({}); setServerError(''); setSubmitLocked(false);
    setShowModal(true);
  };

  const handleFieldChange = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    // Clear field error on change (Day 38 UX)
    if (fieldErrors[key]) setFieldErrors(e => { const n = { ...e }; delete n[key]; return n; });
  };

  const handleSave = async () => {
    // Day 37: guard against double-submit
    if (saveRef.current) return;
    const errs = validateForm(form, products, editProduct?.id);
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }

    saveRef.current = true;
    setSubmitLocked(true);
    setSaving(true); setServerError('');
    try {
      const payload = {
        ...form,
        unit_price: parseFloat(form.unit_price) || 0,
        quantity: parseInt(form.quantity) || 0,
        reorder_level: parseInt(form.reorder_level) || 0,
        supplier: form.supplier || null,
      };
      if (editProduct) {
        await wareiqApi.updateProduct(editProduct.id, payload);
      } else {
        await wareiqApi.createProduct(payload);
      }
      setShowModal(false);
      load();
    } catch (e) {
      const detail = e?.response?.data;
      if (typeof detail === 'object' && detail !== null && !detail.detail) {
        // Django field-level errors
        const mapped = {};
        Object.entries(detail).forEach(([k, v]) => { mapped[k] = Array.isArray(v) ? v[0] : v; });
        setFieldErrors(mapped);
      } else {
        setServerError(detail?.detail || 'Failed to save product.');
      }
    } finally {
      setSaving(false);
      setSubmitLocked(false);
      saveRef.current = false;
    }
  };

  const handleDelete = async (id) => {
    if (deleting) return;
    setDeleting(true);
    try { await wareiqApi.deleteProduct(id); load(); } catch (e) { console.error(e); }
    setDeleting(false);
    setConfirmDelete(null);
  };

  // Day 40: collect unique categories and zones for filter dropdowns
  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
  const zones = ['All', ...new Set(products.map(p => p.zone).filter(Boolean))];
  const statusOptions = ['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Discontinued'];

  const filtered = products.filter(p => {
    const matchSearch = !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase()) ||
      p.bin_location?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    const matchCategory = filterCategory === 'All' || p.category === filterCategory;
    const matchZone = filterZone === 'All' || p.zone === filterZone;
    return matchSearch && matchStatus && matchCategory && matchZone;
  });

  const activeFilters = [filterStatus !== 'All', filterCategory !== 'All', filterZone !== 'All'].filter(Boolean).length;

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Inventory"
        subtitle="Manage products, stock levels, and warehouse locations"
        action={<Button onClick={openAdd}><Plus className="w-4 h-4" />Add Product</Button>}
      />

      {/* Filters — Day 40 enhanced */}
      <Card className="p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
            <input
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Search by name, SKU, barcode, or bin..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { label: 'Status', value: filterStatus, setter: setFilterStatus, options: statusOptions },
              { label: 'Category', value: filterCategory, setter: setFilterCategory, options: categories },
              { label: 'Zone', value: filterZone, setter: setFilterZone, options: zones },
            ].map(({ label, value, setter, options }) => (
              <div key={label} className="relative">
                <select
                  className="appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none min-w-[120px]"
                  value={value}
                  onChange={e => setter(e.target.value)}
                >
                  {options.map(o => <option key={o}>{o === 'All' ? `All ${label}s` : o}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary pointer-events-none" />
              </div>
            ))}
            {activeFilters > 0 && (
              <button
                onClick={() => { setFilterStatus('All'); setFilterCategory('All'); setFilterZone('All'); }}
                className="flex items-center gap-1 text-xs text-danger px-3 py-2 rounded-xl hover:bg-danger/10 border border-danger/20 transition-colors"
              >
                <X className="w-3 h-3" /> Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
              </button>
            )}
          </div>
        </div>
        <p className="text-xs text-textSecondary">
          Showing <span className="font-semibold text-textPrimary">{filtered.length}</span> of {products.length} products
        </p>
      </Card>

      {/* Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Package} title="No products found" subtitle="Add a product or adjust your filters." />
        ) : (
          <TableWrapper>
            <thead>
              <tr className="text-left text-xs text-textSecondary uppercase tracking-wider">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Reorder</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-textPrimary text-sm">{p.name}</div>
                    {p.category && <div className="text-xs text-textSecondary">{p.category}</div>}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-textSecondary">{p.sku}</td>
                  <td className="px-4 py-3 text-xs text-textSecondary">
                    {[p.zone, p.aisle, p.row, p.bin_location].filter(Boolean).join(' / ') || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold text-sm ${p.quantity <= (p.reorder_level || 0) ? 'text-danger' : 'text-textPrimary'}`}>
                      {p.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-textSecondary">{p.reorder_level || '—'}</td>
                  <td className="px-4 py-3 text-sm text-textPrimary">₹{parseFloat(p.unit_price || 0).toFixed(2)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setConfirmDelete(p)} className="p-1.5 rounded-lg hover:bg-danger/10 text-danger transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        )}
      </Card>

      {/* Add/Edit Modal — Day 37+38 */}
      <Modal isOpen={showModal} onClose={() => !saving && setShowModal(false)} title={editProduct ? 'Edit Product' : 'Add Product'}>
        <div className="space-y-4">
          {serverError && <div className="p-3 bg-danger/10 text-danger rounded-lg text-sm">{serverError}</div>}
          <div className="grid grid-cols-2 gap-3">
            {/* Name */}
            <div className="col-span-2">
              <label className="block text-xs text-textSecondary mb-1">Name <span className="text-danger">*</span></label>
              <input
                className={`w-full px-3 py-2 rounded-xl bg-background border text-textPrimary text-sm focus:outline-none focus:ring-2 ${fieldErrors.name ? 'border-danger focus:ring-danger/30' : 'border-border focus:ring-primary/30'}`}
                value={form.name}
                onChange={e => handleFieldChange('name', e.target.value)}
                placeholder="e.g. Industrial Safety Gloves"
              />
              <FieldError msg={fieldErrors.name} />
            </div>
            {/* SKU */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">SKU <span className="text-danger">*</span></label>
              <input
                className={`w-full px-3 py-2 rounded-xl bg-background border text-textPrimary text-sm focus:outline-none focus:ring-2 ${fieldErrors.sku ? 'border-danger focus:ring-danger/30' : 'border-border focus:ring-primary/30'}`}
                value={form.sku}
                onChange={e => handleFieldChange('sku', e.target.value)}
                placeholder="e.g. SKU-001"
              />
              <FieldError msg={fieldErrors.sku} />
            </div>
            {/* Category */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Category</label>
              <input
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.category}
                onChange={e => handleFieldChange('category', e.target.value)}
                placeholder="e.g. Safety Equipment"
              />
            </div>
            {/* Unit Price */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Unit Price (₹)</label>
              <input type="number" min="0" step="0.01"
                className={`w-full px-3 py-2 rounded-xl bg-background border text-textPrimary text-sm focus:outline-none focus:ring-2 ${fieldErrors.unit_price ? 'border-danger focus:ring-danger/30' : 'border-border focus:ring-primary/30'}`}
                value={form.unit_price}
                onChange={e => handleFieldChange('unit_price', e.target.value)}
              />
              <FieldError msg={fieldErrors.unit_price} />
            </div>
            {/* Quantity */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Quantity</label>
              <input type="number" min="0"
                className={`w-full px-3 py-2 rounded-xl bg-background border text-textPrimary text-sm focus:outline-none focus:ring-2 ${fieldErrors.quantity ? 'border-danger focus:ring-danger/30' : 'border-border focus:ring-primary/30'}`}
                value={form.quantity}
                onChange={e => handleFieldChange('quantity', e.target.value)}
              />
              <FieldError msg={fieldErrors.quantity} />
            </div>
            {/* Reorder Level */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Reorder Level</label>
              <input type="number" min="0"
                className={`w-full px-3 py-2 rounded-xl bg-background border text-textPrimary text-sm focus:outline-none focus:ring-2 ${fieldErrors.reorder_level ? 'border-danger focus:ring-danger/30' : 'border-border focus:ring-primary/30'}`}
                value={form.reorder_level}
                onChange={e => handleFieldChange('reorder_level', e.target.value)}
              />
              <FieldError msg={fieldErrors.reorder_level} />
            </div>
            {/* Barcode */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Barcode</label>
              <input className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.barcode} onChange={e => handleFieldChange('barcode', e.target.value)} />
            </div>
            {/* Expiry */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Expiry Date</label>
              <input type="date" className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.expiry_date} onChange={e => handleFieldChange('expiry_date', e.target.value)} />
            </div>
            {/* Zone */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Zone</label>
              <input className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.zone} onChange={e => handleFieldChange('zone', e.target.value)} placeholder="e.g. A" />
            </div>
            {/* Aisle */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Aisle</label>
              <input className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.aisle} onChange={e => handleFieldChange('aisle', e.target.value)} placeholder="e.g. 03" />
            </div>
            {/* Row */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Row</label>
              <input className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.row} onChange={e => handleFieldChange('row', e.target.value)} placeholder="e.g. 02" />
            </div>
            {/* Bin Location */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Bin Location</label>
              <input className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.bin_location} onChange={e => handleFieldChange('bin_location', e.target.value)} placeholder="e.g. A-03-02-B" />
            </div>
            {/* Status */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Status</label>
              <select className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.status} onChange={e => handleFieldChange('status', e.target.value)}>
                {['In Stock', 'Low Stock', 'Out of Stock', 'Discontinued'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            {/* Supplier */}
            <div>
              <label className="block text-xs text-textSecondary mb-1">Supplier</label>
              <select className="w-full px-3 py-2 rounded-xl bg-background border border-border text-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.supplier} onChange={e => handleFieldChange('supplier', e.target.value)}>
                <option value="">— None —</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          {Object.keys(fieldErrors).length > 0 && (
            <p className="text-xs text-danger flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Please fix the errors above before saving.
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)} disabled={saving}>Cancel</Button>
            {/* Day 37: disabled while submitting */}
            <Button className="flex-1" onClick={handleSave} isLoading={saving} disabled={submitLocked}>
              {editProduct ? 'Save Changes' : 'Add Product'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!confirmDelete} onClose={() => !deleting && setConfirmDelete(null)} title="Delete Product">
        <p className="text-textSecondary mb-4">
          Are you sure you want to delete <strong className="text-textPrimary">{confirmDelete?.name}</strong>?
          This cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(null)} disabled={deleting}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={() => handleDelete(confirmDelete.id)} isLoading={deleting}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
