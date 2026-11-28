import { FaInstagram, FaFacebookF } from "react-icons/fa";
import { useSettings } from "../settings/context";
import "./Footer.css";

export default function Footer() {
  const { t } = useSettings();
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Brand */}
        <div className="footer-brand">
          <h3 className="logo">
            {t("footer.brand")} <span>{t("footer.brandAccent")}</span>
          </h3>
          <p>{t("footer.tagline")}</p>
        </div>

        {/* Social Media */}
        <div className="footer-social">
          <h4>{t("footer.follow")}</h4>
          <div className="social-icons">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram size={18} />
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF size={16} />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        © {new Date().getFullYear()} {t("footer.brand")}{" "}
        {t("footer.brandAccent")}. {t("footer.rights")}
      </div>
    </footer>
  );
}
