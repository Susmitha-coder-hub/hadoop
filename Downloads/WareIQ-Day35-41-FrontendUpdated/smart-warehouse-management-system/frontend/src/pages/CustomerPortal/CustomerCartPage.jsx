/**
 * CustomerCartPage
 * GET    /api/customer/portal/cart/         → cart with items
 * PATCH  /api/customer/portal/cart/{id}/    → update item quantity
 * DELETE /api/customer/portal/cart/{id}/    → remove item
 * POST   /api/customer/portal/orders/       → place order (checkout)
 *
 * CustomerCartSerializer fields:
 *   id, items[], total_items, total_amount, created_at, updated_at
 *
 * CustomerCartItemSerializer fields:
 *   id, product{id,name,sku,unit_price,available_quantity,availability}, quantity, line_total
 *
 * CustomerOrderCreateSerializer:
 *   shipping_address (optional), clear_cart (default true)
 *   items (optional – if omitted, backend uses cart items)
 */
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Trash2, Plus, Minus, Package,
  MapPin, CreditCard, ChevronRight, AlertCircle,
} from 'lucide-react';
import customerApi from '../../services/customerApi';
import toast from 'react-hot-toast';

const CartItem = ({ item, onUpdateQty, onRemove, updatingId, removingId }) => {
  const isUpdating = updatingId === item.id;
  const isRemoving = removingId === item.id;

  return (
    <div className={`flex items-center gap-4 p-4 border-b border-border last:border-0 transition-opacity ${isRemoving ? 'opacity-40' : ''}`}>
      {/* Product icon */}
      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Package size={24} className="text-primary" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-text-primary text-sm truncate">{item.product.name}</p>
        <p className="text-xs text-text-secondary font-mono mt-0.5">SKU: {item.product.sku}</p>
        <p className="text-xs text-text-secondary mt-0.5">
          ₹{Number(item.product.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })} each
        </p>
      </div>

      {/* Qty stepper */}
      <div className="flex items-center border border-border rounded-xl overflow-hidden shrink-0">
        <button
          onClick={() => onUpdateQty(item.id, item.quantity - 1)}
          disabled={isUpdating || item.quantity <= 1}
          className="px-3 py-2 bg-background hover:bg-border transition-colors disabled:opacity-40"
        >
          <Minus size={13} />
        </button>
        <span className="px-3 py-2 text-sm font-semibold bg-surface min-w-[2.5rem] text-center">
          {isUpdating ? <div className="w-3 h-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /> : item.quantity}
        </span>
        <button
          onClick={() => onUpdateQty(item.id, item.quantity + 1)}
          disabled={isUpdating || item.quantity >= item.product.available_quantity}
          className="px-3 py-2 bg-background hover:bg-border transition-colors disabled:opacity-40"
        >
          <Plus size={13} />
        </button>
      </div>

      {/* Line total */}
      <div className="text-right shrink-0 w-24">
        <p className="font-bold text-text-primary">
          ₹{Number(item.line_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(item.id)}
        disabled={isRemoving}
        className="p-2 rounded-lg text-text-secondary hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-40"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

const CustomerCartPage = () => {
  const navigate = useNavigate();
  const [cart, setCart]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [updatingId, setUpdating] = useState(null);
  const [removingId, setRemoving] = useState(null);
  const [checkout, setCheckout]   = useState(false);
  const [address, setAddress]     = useState('');
  const [placing, setPlacing]     = useState(false);

  const loadCart = useCallback(() =>
    customerApi.getCart()
      .then(setCart)
      .catch(() => toast.error('Failed to load cart'))
      .finally(() => setLoading(false)),
  []);

  useEffect(() => { loadCart(); }, [loadCart]);

  const handleUpdateQty = async (id, qty) => {
    if (qty < 1) return;
    setUpdating(id);
    try {
      const updated = await customerApi.updateCartItem(id, qty);
      setCart(updated);
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Could not update quantity');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (id) => {
    setRemoving(id);
    try {
      const updated = await customerApi.removeCartItem(id);
      setCart(updated);
      toast.success('Item removed');
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Could not remove item');
    } finally {
      setRemoving(null);
    }
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const order = await customerApi.placeOrder({
        shipping_address: address.trim() || undefined,
        clear_cart: true,
      });
      toast.success(`Order ${order.order_number} placed successfully!`);
      navigate('/customer/orders');
    } catch (err) {
      const msg = err?.response?.data?.detail
        || err?.response?.data?.non_field_errors?.[0]
        || 'Failed to place order';
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-48 bg-surface rounded-xl animate-pulse" />
      {[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-surface rounded-2xl animate-pulse" />)}
    </div>
  );

  const items = cart?.items ?? [];
  const isEmpty = items.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <ShoppingCart size={24} />
          My Cart
        </h1>
        <p className="text-text-secondary mt-1">
          {isEmpty ? 'Your cart is empty.' : `${cart.total_items} item${cart.total_items !== 1 ? 's' : ''} in your cart`}
        </p>
      </div>

      {isEmpty ? (
        <div className="text-center py-20 bg-surface border border-border rounded-2xl">
          <ShoppingCart size={52} className="mx-auto mb-4 text-text-secondary opacity-30" />
          <p className="text-lg font-semibold text-text-primary">Your cart is empty</p>
          <p className="text-text-secondary text-sm mt-1 mb-6">Browse the catalogue to add products.</p>
          <Link
            to="/customer/catalogue"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl
              font-semibold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
          >
            Browse Catalogue <ChevronRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="lg:col-span-2">
            <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-soft">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-bold text-text-primary">Cart Items</h2>
              </div>
              <div>
                {items.map(item => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQty={handleUpdateQty}
                    onRemove={handleRemove}
                    updatingId={updatingId}
                    removingId={removingId}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="space-y-4">
            <div className="bg-surface border border-border rounded-2xl shadow-soft overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-bold text-text-primary">Order Summary</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Subtotal ({cart.total_items} items)</span>
                  <span className="font-semibold text-text-primary">
                    ₹{Number(cart.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="border-t border-border pt-4 flex justify-between">
                  <span className="font-bold text-text-primary">Total</span>
                  <span className="font-bold text-xl text-primary">
                    ₹{Number(cart.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Checkout panel */}
            {!checkout ? (
              <button
                onClick={() => setCheckout(true)}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5
                  bg-primary text-white rounded-xl font-bold text-base hover:bg-primary-hover
                  transition-colors shadow-lg shadow-primary/20"
              >
                <CreditCard size={18} />
                Proceed to Checkout
              </button>
            ) : (
              <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft space-y-4">
                <h3 className="font-bold text-text-primary flex items-center gap-2">
                  <MapPin size={16} className="text-primary" />
                  Shipping Address
                  <span className="text-xs font-normal text-text-secondary">(optional)</span>
                </h3>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  rows={3}
                  placeholder="Leave blank to use your profile address"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl
                    text-sm text-text-primary placeholder:text-text-secondary resize-none
                    focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
                />
                <div className="p-3 bg-warning/10 border border-warning/20 rounded-xl flex items-start gap-2">
                  <AlertCircle size={15} className="text-warning mt-0.5 shrink-0" />
                  <p className="text-xs text-warning font-medium">
                    Placing this order will clear your cart and cannot be undone.
                  </p>
                </div>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5
                    bg-primary text-white rounded-xl font-bold text-base hover:bg-primary-hover
                    transition-colors shadow-lg shadow-primary/20 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {placing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CreditCard size={18} />}
                  {placing ? 'Placing Order…' : 'Place Order'}
                </button>
                <button onClick={() => setCheckout(false)} className="w-full text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerCartPage;
