import { Link } from "react-router-dom";
import { FaInstagram, FaFacebookF } from "react-icons/fa";
import { useSettings } from "../settings/context";
import "./Footer.css";

export default function Footer() {
  const { t } = useSettings();
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* الاسم والوصف */}
        <div className="footer-brand">
          <h3 className="logo">
            {t("footer.brand")} <span>{t("footer.brandAccent")}</span>
          </h3>
          <span className="footer-rule"></span>
          <p>{t("footer.about")}</p>
        </div>

        {/* روابط */}
        <nav className="footer-col" aria-label={t("footer.explore")}>
          <h4>{t("footer.explore")}</h4>
          <Link to="/">{t("nav.home")}</Link>
          <Link to="/occasion">{t("nav.build")}</Link>
          <Link to="/play">{t("play.nav")}</Link>
          <Link to="/my-orders">{t("nav.orders")}</Link>
        </nav>

        {/* السوشال */}
        <div className="footer-col">
          <h4>{t("footer.follow")}</h4>
          <div className="social-icons">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram size={16} />
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF size={14} />
            </a>
          </div>
          <p className="footer-tagline">{t("footer.tagline")}</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} {t("footer.brand")}{" "}
        {t("footer.brandAccent")}. {t("footer.rights")}
      </div>
    </footer>
  );
}
