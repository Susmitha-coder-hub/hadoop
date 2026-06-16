import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { wareiqApi } from "../../src/services/wareiqApi";

const defaultValues = {
  name: "",
  sku: "",
  barcode: "",
  quantity: 0,
  unit_price: "",
  reorder_level: "",
  supplier: "",
  bin_location: "",
  zone: "",
  aisle: "",
  row: "",
  expiry_date: "",
};

const inputClassName = "h-11 w-full rounded-md border border-border bg-surface px-3 text-sm font-semibold text-textPrimary outline-none transition placeholder:text-textSecondary/70 focus:border-primary focus:ring-2 focus:ring-primary/10";

const buildFormValues = (initialValues) => ({
  ...defaultValues,
  ...initialValues,
  supplier: initialValues?.supplier ?? initialValues?.supplier_id ?? "",
  expiry_date: initialValues?.expiry_date || "",
});

const normalizeBarcode = (barcode = "") => barcode.trim().replace(/\s+/g, "").toUpperCase();

export default function ProductForm({ initialValues, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => buildFormValues(initialValues));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    wareiqApi.suppliers().then(setSuppliers).catch(() => {});
  }, []);

  const updateValue = (field) => (event) => setValues((c) => ({ ...c, [field]: event.target.value }));

  const validate = () => {
    const e = {};
    if (!values.name?.trim() || values.name.trim().length < 2) e.name = "Product name is required";
    if (!values.sku?.trim() || values.sku.trim().length < 3) e.sku = "SKU is required";
    if (!values.barcode?.trim() || values.barcode.trim().length < 3) e.barcode = "Barcode is required";
    if (!values.zone?.trim()) e.zone = "Zone is required";
    if (!values.bin_location?.trim()) e.bin_location = "Bin location is required";
    if (!Number.isInteger(Number(values.quantity))) e.quantity = "Quantity must be a whole number";
    if (Number(values.quantity) < 0) e.quantity = "Quantity cannot be negative";
    if (values.unit_price !== "" && isNaN(Number(values.unit_price))) e.unit_price = "Must be a number";
    if (values.reorder_level !== "" && !Number.isInteger(Number(values.reorder_level))) e.reorder_level = "Must be a whole number";
    if (values.aisle !== "" && (!Number.isInteger(Number(values.aisle)) || Number(values.aisle) < 1)) e.aisle = "Must be 1 or higher";
    if (values.row !== "" && (!Number.isInteger(Number(values.row)) || Number(values.row) < 1)) e.row = "Must be 1 or higher";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        sku: values.sku.trim().toUpperCase(),
        barcode: normalizeBarcode(values.barcode),
        quantity: Number(values.quantity),
        unit_price: values.unit_price !== "" ? Number(values.unit_price) : 0,
        reorder_level: values.reorder_level !== "" ? Number(values.reorder_level) : 0,
        supplier: values.supplier || null,
        bin_location: values.bin_location.trim().toUpperCase(),
        zone: values.zone.trim().toUpperCase(),
        aisle: values.aisle !== "" ? Number(values.aisle) : null,
        row: values.row !== "" ? Number(values.row) : null,
        expiry_date: values.expiry_date || null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-textSecondary">Basic Information</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product Name" error={errors.name}>
            <input value={values.name} onChange={updateValue("name")} className={inputClassName} placeholder="Thermal Label Roll" />
          </Field>
          <Field label="SKU" error={errors.sku}>
            <input value={values.sku} onChange={updateValue("sku")} className={`${inputClassName} uppercase`} placeholder="WIQ-001" />
          </Field>
          <Field label="Barcode" error={errors.barcode}>
            <input value={values.barcode || ""} onChange={updateValue("barcode")} className={inputClassName} placeholder="890000000001" />
          </Field>
          <Field label="Expiry Date" error={errors.expiry_date}>
            <input value={values.expiry_date || ""} onChange={updateValue("expiry_date")} type="date" className={inputClassName} />
          </Field>
          <Field label="Quantity" error={errors.quantity}>
            <input value={values.quantity} onChange={updateValue("quantity")} type="number" min="0" className={inputClassName} placeholder="0" />
          </Field>
        </div>
      </div>
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-textSecondary">Pricing & Supplier</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Unit Price (Rs.)" error={errors.unit_price}>
            <input value={values.unit_price || ""} onChange={updateValue("unit_price")} type="number" min="0" step="0.01" className={inputClassName} placeholder="0.00" />
          </Field>
          <Field label="Reorder Level (units)" error={errors.reorder_level}>
            <input value={values.reorder_level || ""} onChange={updateValue("reorder_level")} type="number" min="0" className={inputClassName} placeholder="50" />
          </Field>
          <Field label="Supplier" error={errors.supplier} className="sm:col-span-2">
            <select value={values.supplier || ""} onChange={updateValue("supplier")} className={inputClassName}>
              <option value="">-- No Supplier --</option>
              {suppliers.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
            </select>
          </Field>
        </div>
      </div>
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-textSecondary">Bin Location</p>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <Field label="Zone" error={errors.zone}>
            <input value={values.zone || ""} onChange={updateValue("zone")} className={inputClassName} placeholder="A" />
          </Field>
          <Field label="Aisle" error={errors.aisle}>
            <input value={values.aisle || ""} onChange={updateValue("aisle")} type="number" min="1" className={inputClassName} placeholder="3" />
          </Field>
          <Field label="Row" error={errors.row}>
            <input value={values.row || ""} onChange={updateValue("row")} type="number" min="1" className={inputClassName} placeholder="2" />
          </Field>
          <Field label="Bin Location" error={errors.bin_location}>
            <input value={values.bin_location || ""} onChange={updateValue("bin_location")} className={inputClassName} placeholder="A-3-2-B" />
          </Field>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:bg-primary/50">{isSubmitting ? "Saving..." : "Save Product"}</button>
      </div>
    </form>
  );
}

function Field({ label, error, children, className }) {
  return (
    <label className={`block ${className || ""}`}>
      <span className="text-sm font-bold text-textPrimary">{label}</span>
      <div className="mt-2">{children}</div>
      {error ? (<span className="mt-1 flex items-center gap-1 text-sm font-semibold text-danger"><AlertCircle className="h-4 w-4" />{error}</span>) : null}
    </label>
  );
}
