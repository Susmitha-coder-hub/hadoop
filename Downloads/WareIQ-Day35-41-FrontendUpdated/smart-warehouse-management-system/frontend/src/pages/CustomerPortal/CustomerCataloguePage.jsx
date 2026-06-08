/**
 * CustomerCataloguePage
 * GET /api/customer/portal/catalogue/  → list products
 * POST /api/customer/portal/cart/      → add item to cart
 *
 * Fields from CustomerCatalogueProductSerializer:
 *   id, name, sku, unit_price, available_quantity, availability, expiry_date
 */
import React, { useEffect, useState, useCallback } from 'react';
import { ShoppingCart, Search, Package, CheckCircle, AlertCircle, XCircle, Plus, Minus } from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const AvailabilityBadge = ({ status }) => {
  const map = {
    'In Stock':      { cls: 'bg-success/10 text-success', icon: CheckCircle },
    'Limited Stock': { cls: 'bg-warning/10 text-warning', icon: AlertCircle },
    'Out of Stock':  { cls: 'bg-danger/10 text-danger',   icon: XCircle },
  };
  const { cls, icon: Icon } = map[status] || map['Out of Stock'];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>
      <Icon size={11} />
      {status}
    </span>
  );
};

const ProductCard = ({ product, onAddToCart, addingId }) => {
  const [qty, setQty] = useState(1);
  const isOos      = product.availability === 'Out of Stock';
  const isAdding   = addingId === product.id;

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft
      hover:shadow-glass hover:border-primary/30 transition-all duration-200 flex flex-col">
      {/* Product Icon area */}
      <div className="bg-background border-b border-border p-8 flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Package size={32} className="text-primary" />
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-text-primary text-base leading-snug line-clamp-2">{product.name}</h3>
            <AvailabilityBadge status={product.availability} />
          </div>
          <p className="text-xs text-text-secondary mt-1 font-mono">SKU: {product.sku}</p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-primary">₹{Number(product.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            <p className="text-xs text-text-secondary mt-0.5">{product.available_quantity} units available</p>
          </div>
          {product.expiry_date && (
            <div className="text-right">
              <p className="text-xs text-text-secondary">Expires</p>
              <p className="text-xs font-semibold text-text-primary">{new Date(product.expiry_date).toLocaleDateString()}</p>
            </div>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2">
          {/* Quantity stepper */}
          <div className="flex items-center border border-border rounded-xl overflow-hidden">
            <button
              onClick={() => setQty(q => Math.max(1, q - 1))}
              disabled={isOos}
              className="px-3 py-2 bg-background hover:bg-border transition-colors disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="px-3 py-2 text-sm font-semibold text-text-primary bg-surface min-w-[2.5rem] text-center">{qty}</span>
            <button
              onClick={() => setQty(q => Math.min(product.available_quantity, q + 1))}
              disabled={isOos || qty >= product.available_quantity}
              className="px-3 py-2 bg-background hover:bg-border transition-colors disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={() => onAddToCart(product.id, qty)}
            disabled={isOos || isAdding}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white
              rounded-xl font-semibold text-sm hover:bg-primary-hover transition-colors
              shadow-lg shadow-primary/20 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isAdding ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ShoppingCart size={15} />
            )}
            {isAdding ? 'Adding…' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

const CustomerCataloguePage = () => {
  const [products, setProducts]   = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('All');
  const [addingId, setAddingId]   = useState(null);

  useEffect(() => {
    customerApi.getCatalogue()
      .then(data => {
        const list = Array.isArray(data) ? data : data.results ?? [];
        setProducts(list);
        setFiltered(list);
      })
      .catch(() => toast.error('Failed to load catalogue'))
      .finally(() => setLoading(false));
  }, []);

  const applyFilters = useCallback((q, f) => {
    let result = products;
    if (q) result = result.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()));
    if (f !== 'All') result = result.filter(p => p.availability === f);
    setFiltered(result);
  }, [products]);

  useEffect(() => { applyFilters(search, filter); }, [search, filter, applyFilters]);

  const handleAddToCart = async (productId, quantity) => {
    setAddingId(productId);
    try {
      await customerApi.addToCart(productId, quantity);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Could not add to cart');
    } finally {
      setAddingId(null);
    }
  };

  const filterOptions = ['All', 'In Stock', 'Limited Stock', 'Out of Stock'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Product Catalogue</h1>
        <p className="text-text-secondary mt-1">Browse available products and add them to your cart.</p>
      </div>

      {/* Search + Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl
              text-sm text-text-primary placeholder:text-text-secondary
              focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filterOptions.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors
                ${filter === f
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                  : 'bg-surface text-text-secondary border-border hover:border-primary/50'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-text-secondary">
          <Package size={48} className="mx-auto mb-3 opacity-30" />
          <p className="text-lg font-semibold">No products found</p>
          <p className="text-sm">Try adjusting your search or filter.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-text-secondary">{filtered.length} product{filtered.length !== 1 ? 's' : ''}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} addingId={addingId} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerCataloguePage;
