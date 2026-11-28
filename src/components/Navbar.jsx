import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { PiMoonLight, PiSunLight } from "react-icons/pi";
import { KEYS, getStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import "./Navbar.css";

export default function Navbar() {
  const { t, toggleLang, theme, toggleTheme } = useSettings();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // useLocation بخلي النافبار يتحدث مع كل صفحة، فعدد السلة بضل صح
  useLocation();
  const cartCount = getStep(KEYS.cart, []).length;

  return (
    <nav className="navbar">
      <NavLink to="/" className="logo" onClick={close}>
        {t("footer.brand")} <span>{t("footer.brandAccent")}</span>
      </NavLink>

      <div className={`nav-links ${open ? "open" : ""}`}>
        <NavLink to="/" end onClick={close}>
          {t("nav.home")}
        </NavLink>
        <NavLink to="/occasion" onClick={close}>
          {t("nav.build")}
        </NavLink>
        <NavLink to="/play" onClick={close}>
          {t("play.nav")}
        </NavLink>
        <NavLink to="/my-orders" onClick={close}>
          {t("nav.orders")}
        </NavLink>
        <NavLink to="/cart" className="cart-link" onClick={close}>
          <HiOutlineShoppingBag size={17} /> {t("nav.cart")}
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </NavLink>
      </div>

      {/* اللغة والثيم: ظاهرين دايماً حتى عالموبايل */}
      <div className="nav-tools">
        <button
          className="tool-btn lang-btn"
          onClick={toggleLang}
          aria-label={t("nav.otherLangLabel")}
          title={t("nav.otherLangLabel")}
        >
          {t("nav.otherLang")}
        </button>
        <button
          className="tool-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t("nav.toLight") : t("nav.toDark")}
          title={theme === "dark" ? t("nav.toLight") : t("nav.toDark")}
        >
          {theme === "dark" ? <PiSunLight /> : <PiMoonLight />}
        </button>
        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </nav>
  );
}
