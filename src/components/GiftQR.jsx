import { QRCodeSVG } from "qrcode.react";
import { useSettings } from "../settings/context";
import { shareUrl } from "../utils/share";
import "./GiftQR.css";

// رمز QR لبطاقة الهدية: لما ينمسح بيفتح صفحة فيها الرسالة
export default function GiftQR({ gift }) {
  const { t } = useSettings();
  const url = shareUrl("/gift", gift);

  return (
    <div className="gift-qr">
      <div className="gq-code">
        <QRCodeSVG
          value={url}
          size={150}
          level="L"
          bgColor="#fffdf9"
          fgColor="#3e2723"
          marginSize={2}
        />
      </div>
      <div className="gq-info">
        <h4>{t("gift.qrTitle")}</h4>
        <p>{t("gift.qrText")}</p>
        <a href={url} target="_blank" rel="noreferrer">
          {t("gift.open")} ↗
        </a>
      </div>
    </div>
  );
}
