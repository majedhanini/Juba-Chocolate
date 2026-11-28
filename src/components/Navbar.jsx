import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo" onClick={close}>
        Juba <span>Chocolate</span>
      </NavLink>

      <button className="menu-btn" onClick={() => setOpen(!open)}>
        {open ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${open ? "open" : ""}`}>
        <NavLink to="/" end onClick={close}>
          Home
        </NavLink>
        <NavLink to="/occasion" onClick={close}>
          Find a Gift
        </NavLink>
        <NavLink to="/customize" onClick={close}>
          Build a Box
        </NavLink>
        <NavLink to="/my-orders" onClick={close}>
          My Orders
        </NavLink>
        <NavLink to="/cart" className="cart-link" onClick={close}>
          Cart 🛍️
        </NavLink>
      </div>
    </nav>
  );
}
