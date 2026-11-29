import { useTranslation } from "react-i18next";

function LanguageSelector() {
    const { i18n } = useTranslation();

    const changeLanguage = (event) => {
        i18n.changeLanguage(event.target.value);
        localStorage.setItem("language", event.target.value);
    };

    return (
        <select
            value={i18n.language}
            onChange={changeLanguage}
        >
            <option value="en">🇬🇧 English</option>
            <option value="de">🇩🇪 Deutsch</option>
        </select>
    );
}

export default LanguageSelector;