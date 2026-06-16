import { motion } from "framer-motion";
import { AlertTriangle, Package, Plus, ScanLine, Warehouse } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import ConfirmModal from "../../components/wareiq/ConfirmModal";
import EmptyState from "../../components/wareiq/EmptyState";
import KpiCard from "../../components/wareiq/KpiCard";
import Pagination from "../../components/wareiq/Pagination";
import SectionHeader from "../../components/wareiq/SectionHeader";
import ScannerModal from "../../src/components/ui/ScannerModal";
import { wareiqApi } from "../../src/services/wareiqApi";
import { getProductStockStatus } from "../../src/utils/productStatus";
import { addScanUpdateListener } from "../../src/utils/scanRealtime";
import { showToast } from "../../src/utils/toast";
import InventoryFilters from "./InventoryFilters";
import ProductDetailsPanel from "./ProductDetailsPanel";
import ProductForm from "./ProductForm";
import ProductTable from "./ProductTable";

const pageSize = 6;

const normalizeScanCode = (code = "") => code.trim().replace(/\s+/g, "").toUpperCase();

const sameCode = (left, right) => normalizeScanCode(left || "") === normalizeScanCode(right || "");

const createNextSku = (products) => {
  const nextNumber = products.reduce((highest, product) => {
    const match = /^WIQ-(\d{3,})$/i.exec(product.sku || "");
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0) + 1;

  return `WIQ-${String(nextNumber).padStart(3, "0")}`;
};

const findProductByScan = (products, code) => (
  products.find((product) => sameCode(product.barcode, code) || sameCode(product.sku, code))
);

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortKey, setSortKey] = useState("lastUpdated");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [autoCreatedProduct, setAutoCreatedProduct] = useState(null); // ← new

  const loadProducts = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      const items = await wareiqApi.products();
      setProducts(items);
      setSelectedProduct((current) => {
        if (!current) return items[0] || null;
        return items.find((item) => item.id === current.id) || current;
      });
      setError("");
      return items;
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Unable to load inventory");
      return [];
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => loadProducts());
  }, [loadProducts]);

  useEffect(() => {
    return addScanUpdateListener((scan) => {
      loadProducts({ silent: true }).then((items) => {
        if (!scan?.barcode) return;
        const matchedProduct = items.find((product) => product.barcode === scan.barcode || product.sku === scan.sku);
        if (matchedProduct) setSelectedProduct(matchedProduct);
      });
    });
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch = `${product.name} ${product.sku} ${product.barcode || ""}`.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = category === "All" || product.zone === category;
        const productStatus = getProductStockStatus(product);
        const matchesStatus = status === "All" || productStatus === status;
        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        const firstValue = a[sortKey];
        const secondValue = b[sortKey];
        if (firstValue < secondValue) return sortDirection === "asc" ? -1 : 1;
        if (firstValue > secondValue) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
  }, [products, searchTerm, category, status, sortKey, sortDirection]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visibleProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);
  const lowStockCount = products.filter((product) => getProductStockStatus(product) === "Low Stock").length;
  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((product) => product.zone).filter(Boolean))).sort()], [products]);

  const updateSort = (key) => {
    if (sortKey === key) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDirection("asc");
  };

  const saveProduct = async (values) => {
    if (editingProduct) {
      const updatedProduct = await wareiqApi.updateProduct(editingProduct, values);
      setProducts((items) => items.map((item) => (item.id === editingProduct.id ? updatedProduct : item)));
      setSelectedProduct(updatedProduct);
    } else {
      const newProduct = await wareiqApi.createProduct(values);
      setProducts((items) => [newProduct, ...items]);
      setSelectedProduct(newProduct);
    }
    setEditingProduct(null);
    setAutoCreatedProduct(null); // ← clear auto-create flag
    setShowForm(false);
  };

  const handleBarcodeScan = async (code) => {
    const normalizedCode = normalizeScanCode(code);
    if (!normalizedCode) {
      showToast.error("Scanned barcode was empty. Please try again.");
      return;
    }

    setPage(1);

    try {
      const items = await loadProducts({ silent: true });
      const localMatch = findProductByScan(items, normalizedCode);

      if (localMatch) {
        setSelectedProduct(localMatch);
        setSearchTerm(localMatch.barcode || localMatch.sku);
        showToast.success(`Loaded: ${localMatch.name}`);
        return;
      }

      const backendScan = await wareiqApi.barcodeLookup(normalizedCode);
      const refreshedItems = await loadProducts({ silent: true });
      const backendMatch = findProductByScan(refreshedItems, backendScan.barcode || backendScan.sku || normalizedCode);

      if (!backendMatch) {
        showToast.error(`Barcode exists, but inventory did not return the matching product.`);
        return;
      }

      setSelectedProduct(backendMatch);
      setSearchTerm(backendMatch.barcode || backendMatch.sku);
      showToast.success(`Loaded: ${backendMatch.name}`);
    } catch (err) {
      if (err?.response?.status === 404) {
        try {
          const currentItems = products.length ? products : await loadProducts({ silent: true });
          const nextSku = createNextSku(currentItems);

          const newProduct = await wareiqApi.createProduct({
            barcode: normalizedCode,
            name: `New Product ${nextSku}`,
            sku: nextSku,
            quantity: 0,
            reorder_level: 10,
            unit_price: 0,
            bin_location: "UNASSIGNED",
            zone: "UNASSIGNED",
            aisle: 1,
            row: 1,
          });

          setProducts((prev) => [newProduct, ...prev]);
          setSelectedProduct(newProduct);
          setSearchTerm(newProduct.barcode);

          setShowScanner(false);
          setEditingProduct(newProduct);
          setAutoCreatedProduct(newProduct);
          setShowForm(true);

          showToast.success(`Added ${newProduct.sku} to inventory. Complete its details.`);

        } catch (createErr) {
          console.error('Auto-create error:', createErr?.response?.data);
          showToast.error(
            createErr?.response?.data?.detail ||
            JSON.stringify(createErr?.response?.data) ||
            `Failed to create product for barcode: ${normalizedCode}`
          );
        }
      } else {
        console.error('Barcode lookup failed:', err);
        showToast.error(
          err?.response?.data?.detail ||
          `Scan failed for barcode: ${normalizedCode}`
        );
      }
    }
  };

  const confirmDelete = async () => {
    await wareiqApi.deleteProduct(deleteTarget);
    setProducts((items) => items.filter((item) => item.id !== deleteTarget.id));
    if (selectedProduct?.id === deleteTarget.id) {
      setSelectedProduct(null);
    }
    setDeleteTarget(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="min-h-screen bg-background p-4 text-textPrimary sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <SectionHeader
          title="Inventory Management"
          description="Track warehouse stock positions, low inventory risk, and SKU status."
          actions={
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setShowScanner(true)} className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">
                <ScanLine className="h-4 w-4" />
                Scan Barcode
              </button>
              <button type="button" onClick={() => { setEditingProduct(null); setShowForm(true); }} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover">
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </div>
          }
        />

        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard title="Total SKUs" value={products.length} helper="Across all categories" icon={Package} tone="primary" trend={4} />
          <KpiCard title="Low Stock Alerts" value={lowStockCount} helper="Needs replenishment review" icon={AlertTriangle} tone="warning" trend={-2} />
          <KpiCard title="Units On Hand" value={totalUnits.toLocaleString()} helper="Current tracked stock" icon={Warehouse} tone="success" trend={7} />
        </div>

        <InventoryFilters
          searchTerm={searchTerm}
          category={category}
          status={status}
          categories={categories}
          onSearchTermChange={(value) => { setSearchTerm(value); setPage(1); }}
          onCategoryChange={(value) => { setCategory(value); setPage(1); }}
          onStatusChange={(value) => { setStatus(value); setPage(1); }}
        />

        {showForm ? (
          <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
            {/* ← Banner shown only for auto-created products */}
            {autoCreatedProduct ? (
              <div className="mb-4 rounded-md bg-warning/10 border border-warning/30 px-4 py-3 text-sm font-semibold text-warning">
                New barcode scanned - product added to inventory. Complete the details below.
              </div>
            ) : null}
            <h2 className="mb-4 text-lg font-bold text-textPrimary">{editingProduct ? "Edit Product" : "Add Product"}</h2>
            <ProductForm
              key={editingProduct?.id || "new-product"}
              initialValues={editingProduct}
              categories={categories}
              onSubmit={saveProduct}
              onCancel={() => { setShowForm(false); setEditingProduct(null); setAutoCreatedProduct(null); }}
            />
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            {loading ? (
              <div className="rounded-lg border border-border bg-surface p-6 text-sm font-bold text-textSecondary shadow-sm">Loading inventory...</div>
            ) : error ? (
              <div className="rounded-lg border border-border bg-surface p-6 text-sm font-bold text-danger shadow-sm">{error}</div>
            ) : visibleProducts.length ? (
              <>
                <ProductTable
                  products={visibleProducts}
                  sortKey={sortKey}
                  sortDirection={sortDirection}
                  onSort={updateSort}
                  onView={setSelectedProduct}
                  onEdit={(product) => { setEditingProduct(product); setShowForm(true); }}
                  onDelete={setDeleteTarget}
                />
                <Pagination page={page} pageCount={pageCount} onPageChange={setPage} totalItems={filteredProducts.length} pageSize={pageSize} />
              </>
            ) : (
              <EmptyState />
            )}
          </div>
          <ProductDetailsPanel product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product"
        description={deleteTarget ? `Remove ${deleteTarget.name} from this inventory view?` : ""}
        confirmLabel="Delete Product"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <ScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScan={handleBarcodeScan}
      />
    </motion.div>
  );
}
