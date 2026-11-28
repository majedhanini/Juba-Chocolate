import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { KEYS, getStep } from "../utils/storage";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // useLocation بخلي النافبار يتحدث مع كل صفحة، فعدد السلة بضل صح
  useLocation();
  const cartCount = getStep(KEYS.cart, []).length;

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo" onClick={close}>
        Juba <span>Chocolate</span>
      </NavLink>

      <button
        className="menu-btn"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${open ? "open" : ""}`}>
        <NavLink to="/" end onClick={close}>
          Home
        </NavLink>
        <NavLink to="/occasion" onClick={close}>
          Build a Box
        </NavLink>
        <NavLink to="/my-orders" onClick={close}>
          My Orders
        </NavLink>
        <NavLink to="/cart" className="cart-link" onClick={close}>
          <HiOutlineShoppingBag size={17} /> Cart
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </NavLink>
      </div>
    </nav>
  );
}
