import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { PiLinkSimpleLight, PiCheckLight } from "react-icons/pi";
import { useSettings } from "../settings/context";
import { shareUrl } from "../utils/share";
import "./ShareBox.css";

// مشاركة العلبة: رابط فيه تصميم العلبة (بدون الرسالة الخاصة)
export default function ShareBox({ box }) {
  const { t } = useSettings();
  const [copied, setCopied] = useState(false);
  const url = shareUrl("/box", box);

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `${t("share.text")}\n${url}`,
  )}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t("share.copy"), url);
    }
  };

  return (
    <div className="share-box">
      <a className="sb-wa" href={whatsapp} target="_blank" rel="noreferrer">
        <FaWhatsapp /> {t("share.btn")}
      </a>
      <button className="sb-copy" onClick={copy}>
        {copied ? <PiCheckLight /> : <PiLinkSimpleLight />}
        {copied ? t("share.copied") : t("share.copy")}
      </button>
    </div>
  );
}
