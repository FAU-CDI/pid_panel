import { useNavigate } from "react-router-dom";

import "../styles/NamespaceCard.css";
import InfoTooltip from "./InfoTooltip";
import { useTranslation } from "react-i18next";

export default function NamespaceCard({ namespace }) {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div
            className="namespace-card"
            onClick={() => navigate(`/namespaces/${namespace.id}`)}
        >
            <h2>
                {namespace.id}
                <strong>
                    <InfoTooltip text="This is the unique keyword for your namespace." />
                </strong>
            </h2>

            <p>
                <strong>
                    {t("namespaceTags")}
                    <InfoTooltip text={t("tagsTooltip")} />
                </strong>
                <br />
                {namespace.tags.join(", ")}
            </p>

            <p>
                <strong>
                    {t("role")}
                    <InfoTooltip text={t("roleTooltip")} />
                </strong>
                <br />
                {namespace.role}
            </p>

            <div>
                <strong>
                    {t("mountInfo")}
                    <InfoTooltip text={t("mountInfoTooltip")} />
                </strong>

                {namespace.mounts?.length > 0 ? (
                    <ul>
                        {namespace.mounts.map((mount, index) => (
                            <li key={index}>
                                <a
                                    href={mount}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(event) => event.stopPropagation()}
                                >
                                    {mount}
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>{t("noMountsAvailable")}</p>
                )}
            </div>

            <button
                type="button"
                className="manage-button"
                onClick={(event) => {
                    event.stopPropagation();
                    navigate(`/namespaces/${namespace.id}/manage`);
                }}
            >
                {t("manage")}
            </button>
        </div>
    );
}