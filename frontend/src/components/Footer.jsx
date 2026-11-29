import "../styles/Footer.css";
import { useTranslation } from "react-i18next";

export default function Footer() {  
  const documentationUrl = import.meta.env.VITE_DOCUMENTATION_URL;
  const imprintUrl = import.meta.env.VITE_IMPRINT_URL;
  const privacyPolicyUrl = import.meta.env.VITE_PRIVACY_POLICY_URL;
  const accessibilityUrl = import.meta.env.VITE_ACCESSIBILITY_URL;
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="footer-links">
        <a
          href={documentationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          {t("documentation")}
        </a>

        <a
          href={imprintUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          {t("imprint")}
        </a>

        <a
          href={privacyPolicyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          {t("privacyPolicy")}
        </a>

        <a
          href={accessibilityUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          {t("accessibility")}
        </a>
      </div>
    </footer>
  );
}