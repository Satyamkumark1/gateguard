import React, { useState, useCallback } from 'react';
import { ShoppingCart, Plus, Minus, X, CheckCircle, ChevronRight, Flame, Star, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

/* ─── Menu Data ─────────────────────────────── */
const CATEGORIES = ['All', 'Meals', 'Snacks', 'Drinks', 'Desserts'];

const MENU = [
  // Meals
  { id: 'm1', name: 'Chicken Biryani', cat: 'Meals', price: 280, time: 12, rating: 4.8, hot: true, emoji: '🍛', desc: 'Aromatic basmati, tender chicken, saffron gravy' },
  { id: 'm2', name: 'Veg Biryani',     cat: 'Meals', price: 220, time: 10, rating: 4.6, hot: false, emoji: '🫕', desc: 'Seasonal veggies, dum style, served with raita' },
  { id: 'm3', name: 'Paneer Butter Masala + Naan', cat: 'Meals', price: 260, time: 14, rating: 4.7, hot: true, emoji: '🍲', desc: 'Rich tomato gravy, soft butter naan' },
  { id: 'm4', name: 'Chole Bhature',   cat: 'Meals', price: 180, time: 8,  rating: 4.5, hot: false, emoji: '🥘', desc: 'Spiced chickpeas, fluffy bhature, pickled onion' },
  // Snacks
  { id: 's1', name: 'Samosa (2 pcs)',  cat: 'Snacks', price: 60,  time: 3,  rating: 4.7, hot: true, emoji: '🥟', desc: 'Crispy pastry, spiced potato filling, mint chutney' },
  { id: 's2', name: 'Pav Bhaji',       cat: 'Snacks', price: 120, time: 7,  rating: 4.6, hot: true, emoji: '🍞', desc: 'Mumbai-style, buttered pav, mixed veggie bhaji' },
  { id: 's3', name: 'Nachos & Salsa',  cat: 'Snacks', price: 160, time: 5,  rating: 4.4, hot: false, emoji: '🌮', desc: 'Crispy corn chips, house-made salsa, jalapeños' },
  { id: 's4', name: 'Popcorn (Large)', cat: 'Snacks', price: 90,  time: 3,  rating: 4.5, hot: false, emoji: '🍿', desc: 'Salted / Butter / Masala — pick your flavour' },
  { id: 's5', name: 'Burger (Veg)',    cat: 'Snacks', price: 140, time: 7,  rating: 4.3, hot: false, emoji: '🍔', desc: 'Aloo tikki, lettuce, mayo, toasted bun' },
  // Drinks
  { id: 'd1', name: 'Mango Lassi',     cat: 'Drinks', price: 80,  time: 3,  rating: 4.9, hot: false, emoji: '🥭', desc: 'Real Alphonso mango, thick curd, chilled' },
  { id: 'd2', name: 'Cold Coffee',     cat: 'Drinks', price: 100, time: 4,  rating: 4.6, hot: false, emoji: '☕', desc: 'Strong brew, chilled, with ice cream scoop' },
  { id: 'd3', name: 'Fresh Lime Soda', cat: 'Drinks', price: 60,  time: 2,  rating: 4.5, hot: false, emoji: '🍋', desc: 'Sweet / salt / masala — your choice' },
  { id: 'd4', name: 'Masala Chai',     cat: 'Drinks', price: 40,  time: 3,  rating: 4.8, hot: true, emoji: '🍵', desc: 'Ginger-cardamom, strong brew, pulled style' },
  { id: 'd5', name: 'Mineral Water',   cat: 'Drinks', price: 20,  time: 1,  rating: 4.2, hot: false, emoji: '💧', desc: '500ml sealed bottle' },
  // Desserts
  { id: 'ds1', name: 'Gulab Jamun',    cat: 'Desserts', price: 80,  time: 4, rating: 4.8, hot: false, emoji: '🍮', desc: '2 pieces, warm, rose syrup, served with ice cream' },
  { id: 'ds2', name: 'Ice Cream Cup',  cat: 'Desserts', price: 60,  time: 2, rating: 4.7, hot: false, emoji: '🍦', desc: 'Vanilla / Chocolate / Strawberry' },
  { id: 'ds3', name: 'Jalebi',         cat: 'Desserts', price: 70,  time: 5, rating: 4.6, hot: true, emoji: '🌀', desc: 'Crispy, fresh fried, sugar syrup dip' },
];

/* ─── Cart Hook ─────────────────────────────── */
function useCart() {
  const [cart, setCart] = useState({});
  const add    = useCallback(id => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 })), []);
  const remove = useCallback(id => setCart(c => { const n = { ...c }; if (n[id] > 1) n[id]--; else delete n[id]; return n; }), []);
  const clear  = useCallback(() => setCart({}), []);
  const total  = Object.entries(cart).reduce((s, [id, qty]) => {
    const item = MENU.find(m => m.id === id);
    return s + (item ? item.price * qty : 0);
  }, 0);
  const count = Object.values(cart).reduce((s, q) => s + q, 0);
  return { cart, add, remove, clear, total, count };
}

/* ─── Component ─────────────────────────────── */
export default function FoodOrdering({ seatNumber = null }) {
  const [category, setCategory] = useState('All');
  const [showCart, setShowCart] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [seatInput, setSeatInput] = useState(seatNumber || '');
  const { cart, add, remove, clear, total, count } = useCart();

  const filtered = category === 'All' ? MENU : MENU.filter(m => m.cat === category);
  const cartItems = Object.entries(cart).map(([id, qty]) => ({ ...MENU.find(m => m.id === id), qty }));

  const handleOrder = () => {
    if (!seatInput.trim()) return;
    setOrdered(true);
    clear();
    setTimeout(() => setOrdered(false), 5000);
    setShowCart(false);
  };

  return (
    <div className="flex flex-col gap-4 animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-text-primary">Food & Drinks</h2>
          <p className="text-xs text-text-muted">Order to your seat — delivered in 10–15 min</p>
        </div>
        {count > 0 && (
          <button
            onClick={() => setShowCart(true)}
            className="relative flex items-center gap-2 bg-accent-orange/15 border border-accent-orange/30 hover:bg-accent-orange/25 text-accent-orange px-3.5 py-2 rounded-xl text-sm font-bold transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            Cart
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-accent-orange text-white text-[10px] font-black rounded-full flex items-center justify-center">
              {count}
            </span>
          </button>
        )}
      </div>

      {/* Success banner */}
      {ordered && (
        <div className="flex items-center gap-3 bg-accent-green/10 border border-accent-green/30 rounded-2xl p-4 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-accent-green flex-shrink-0" />
          <div>
            <p className="font-bold text-sm text-accent-green">Order Placed! 🎉</p>
            <p className="text-xs text-text-muted">Delivering to seat <strong className="text-text-secondary">{seatInput}</strong> in ~12 minutes</p>
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all',
              category === cat
                ? 'bg-accent-orange/20 border-accent-orange/40 text-accent-orange'
                : 'bg-bg-secondary border-bg-tertiary text-text-muted hover:text-text-secondary'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Menu grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map(item => {
          const qty = cart[item.id] || 0;
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 bg-bg-secondary border border-bg-tertiary rounded-2xl p-3.5 transition-all hover:border-accent-orange/20"
            >
              {/* Emoji */}
              <div className="w-12 h-12 rounded-xl bg-bg-tertiary flex items-center justify-center text-2xl flex-shrink-0">
                {item.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <p className="font-bold text-sm text-text-primary truncate">{item.name}</p>
                  {item.hot && <Flame className="w-3 h-3 text-accent-orange flex-shrink-0" />}
                </div>
                <p className="text-[11px] text-text-muted truncate mb-1">{item.desc}</p>
                <div className="flex items-center gap-3 text-[10px] text-text-muted">
                  <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5 text-accent-yellow" fill="#facc15" />{item.rating}</span>
                  <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{item.time}m</span>
                  <span className="font-bold text-text-primary text-xs">₹{item.price}</span>
                </div>
              </div>

              {/* Add / qty controls */}
              {qty === 0 ? (
                <button
                  onClick={() => add(item.id)}
                  className="flex-shrink-0 w-8 h-8 rounded-xl bg-accent-orange/15 border border-accent-orange/30 hover:bg-accent-orange/25 text-accent-orange flex items-center justify-center transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex-shrink-0 flex items-center gap-1">
                  <button onClick={() => remove(item.id)} className="w-7 h-7 rounded-lg bg-bg-tertiary hover:bg-bg-primary text-text-secondary flex items-center justify-center transition-all">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-bold text-accent-orange">{qty}</span>
                  <button onClick={() => add(item.id)} className="w-7 h-7 rounded-lg bg-accent-orange/15 hover:bg-accent-orange/25 text-accent-orange flex items-center justify-center transition-all">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating cart button (mobile) */}
      {count > 0 && !showCart && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 md:hidden z-30 animate-fade-in">
          <button
            onClick={() => setShowCart(true)}
            className="flex items-center gap-3 bg-accent-orange text-white px-5 py-3 rounded-2xl font-bold shadow-2xl text-sm"
            style={{ boxShadow: '0 8px 32px rgba(249,115,22,0.45)' }}
          >
            <ShoppingCart className="w-4 h-4" />
            View Cart · {count} items · ₹{total}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full max-w-lg bg-bg-secondary border border-bg-tertiary rounded-t-3xl md:rounded-3xl p-5 animate-fade-in" style={{ maxHeight: '85vh', overflowY: 'auto' }}>
            {/* Cart Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-lg text-text-primary">Your Order</h3>
              <button onClick={() => setShowCart(false)} className="w-8 h-8 rounded-xl bg-bg-tertiary flex items-center justify-center text-text-muted hover:text-text-primary transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Seat input */}
            <div className="mb-4">
              <label className="text-xs font-bold text-text-muted mb-1.5 block">Deliver to Seat Number</label>
              <input
                type="text"
                value={seatInput}
                onChange={e => setSeatInput(e.target.value)}
                placeholder="e.g. L3-Row 5-Seat 12"
                className="w-full bg-bg-tertiary border border-bg-tertiary focus:border-accent-orange/50 rounded-xl px-3 py-2.5 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted"
              />
            </div>

            {/* Cart items */}
            <div className="flex flex-col gap-2 mb-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center gap-3 bg-bg-tertiary rounded-xl p-3">
                  <span className="text-xl">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-text-primary truncate">{item.name}</p>
                    <p className="text-xs text-text-muted">₹{item.price} × {item.qty}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => remove(item.id)} className="w-6 h-6 rounded-lg bg-bg-secondary text-text-muted flex items-center justify-center">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-text-primary">{item.qty}</span>
                    <button onClick={() => add(item.id)} className="w-6 h-6 rounded-lg bg-accent-orange/15 text-accent-orange flex items-center justify-center">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-accent-orange w-14 text-right">₹{item.price * item.qty}</p>
                </div>
              ))}
            </div>

            {/* Total & place order */}
            <div className="border-t border-bg-tertiary pt-4">
              <div className="flex items-center justify-between mb-1 text-sm">
                <span className="text-text-muted">Subtotal</span>
                <span className="text-text-primary font-bold">₹{total}</span>
              </div>
              <div className="flex items-center justify-between mb-4 text-sm">
                <span className="text-text-muted">Delivery</span>
                <span className="text-accent-green font-bold">Free</span>
              </div>
              <button
                onClick={handleOrder}
                disabled={!seatInput.trim() || cartItems.length === 0}
                className={cn(
                  'w-full py-3.5 rounded-2xl font-black text-base transition-all',
                  seatInput.trim() && cartItems.length > 0
                    ? 'bg-accent-orange text-white hover:brightness-110'
                    : 'bg-bg-tertiary text-text-muted cursor-not-allowed'
                )}
                style={seatInput.trim() && cartItems.length > 0 ? { boxShadow: '0 4px 24px rgba(249,115,22,0.35)' } : {}}
              >
                Place Order · ₹{total}
              </button>
              {!seatInput.trim() && (
                <p className="text-center text-xs text-accent-red mt-2">Please enter your seat number</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
