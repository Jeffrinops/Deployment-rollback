import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

function App() {
  const [menu, setMenu] = useState([]);
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState({});
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/menu`).then(r => r.json()).then(setMenu).catch(() => setError("Could not load the menu."));
  }, []);

  useEffect(() => setCoupon(null), [cart]);

  const add = (item) => setCart(current => ({ ...current, [item.id]: { ...item, quantity: (current[item.id]?.quantity || 0) + 1 } }));
  const changeQuantity = (id, amount) => setCart(current => {
    const next = { ...current };
    const quantity = (next[id]?.quantity || 0) + amount;
    if (quantity <= 0) delete next[id]; else next[id] = { ...next[id], quantity };
    return next;
  });
  const items = Object.values(cart);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const finalTotal = coupon?.valid ? coupon.finalAmount : total;
  const categories = ["All", ...new Set(menu.map(item => item.category))];
  const visibleMenu = category === "All" ? menu : menu.filter(item => item.category === category);

  async function applyCoupon() {
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal: total })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Coupon validation failed");
      setCoupon(data);
    } catch (e) {
      setCoupon(null);
      setError(e.message);
    }
  }

  async function placeOrder() {
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, couponCode: coupon?.valid ? coupon.code : "" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Order failed");
      setConfirmation(data);
      setCart({});
    } catch (e) {
      setError(e.message);
    }
  }

  if (confirmation) {
    return (
      <main className="confirmation-page">
        <div className="confirmation-card">
          <div className="check">✓</div>
          <p className="eyebrow">ORDER CONFIRMED</p>
          <h1>Thanks for your order!</h1>
          <p>Your food is being prepared.</p>
          <div className="order-meta"><span>{confirmation.id}</span><strong>₹{confirmation.total}</strong></div>
          <button onClick={() => setConfirmation(null)}>Back to menu</button>
        </div>
      </main>
    );
  }

  return (
    <div>
      <header>
        <a className="brand" href="#"><span>TT</span>Tasty Town</a>
        <div className="version">v2 · Coupon</div>
        <a className="cart-link" href="#cart">Cart <b>{items.reduce((n, i) => n + i.quantity, 0)}</b></a>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">FRESH • FAST • DELICIOUS</p>
          <h1>Your favorites,<br/><em>delivered happy.</em></h1>
          <p>Explore fresh food made for every craving.</p>
          <a href="#menu">Explore menu ↓</a>
        </div>
        <div className="hero-dish">🍕</div>
      </section>

      <main id="menu" className="content">
        <div className="section-heading"><div><p className="eyebrow">WHAT ARE YOU CRAVING?</p><h2>Popular near you</h2></div></div>
        <div className="categories">
          {categories.map(name => <button className={category === name ? "active" : ""} key={name} onClick={() => setCategory(name)}>{name}</button>)}
        </div>
        {error && <p className="error">{error}</p>}
        <div className="layout">
          <section className="menu-grid">
            {visibleMenu.map(item => (
              <article className="food-card" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="food-info">
                  <span className="category">{item.category}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="card-bottom"><strong>₹{item.price}</strong><button onClick={() => add(item)} aria-label={`Add ${item.name}`}>+</button></div>
                </div>
              </article>
            ))}
          </section>

          <aside id="cart" className="cart">
            <h2>Your cart</h2>
            {items.length === 0 ? <div className="empty"><span>🛒</span><p>Your cart is empty</p></div> :
              items.map(item => (
                <div className="cart-item" key={item.id}>
                  <div><strong>{item.name}</strong><small>₹{item.price}</small></div>
                  <div className="quantity"><button onClick={() => changeQuantity(item.id, -1)}>−</button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.id, 1)}>+</button></div>
                </div>
              ))}
            <div className="coupon">
              <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" />
              <button onClick={applyCoupon} disabled={!items.length}>Apply</button>
            </div>
            {coupon?.valid && <p className="coupon-success">{coupon.code} applied — saved ₹{coupon.discount}</p>}
            <div className="totals">
              <div><span>Subtotal</span><strong>₹{total}</strong></div>
              {coupon?.valid && <div className="discount"><span>Discount ({coupon.discountPercent}%)</span><strong>−₹{coupon.discount}</strong></div>}
              {coupon?.valid && <div><span>Total</span><strong>₹{finalTotal}</strong></div>}
            </div>
            <button className="place-order" disabled={!items.length} onClick={placeOrder}>Place order · ₹{finalTotal}</button>
          </aside>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
