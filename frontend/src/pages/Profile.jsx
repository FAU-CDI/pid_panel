import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";

export default function Profile() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [apiKeys, setApiKeys] = useState([]);

    const [loading, setLoading] = useState(true);
    const [keysLoading, setKeysLoading] = useState(true);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [comment, setComment] = useState("");
    const [expiresAt, setExpiresAt] = useState("");

    const [newKey, setNewKey] = useState(null);
    const { t } = useTranslation();


    useEffect(() => {
        loadProfile();
        loadApiKeys();
    }, []);

    async function loadProfile() {
        try {
            const response = await fetch(
                "/pid/me",
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load profile");
            }

            const data = await response.json();
            setUser(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function loadApiKeys() {
        try {
            const response = await fetch(
                "/pid/profile/keys",
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to load API keys");
            }

            const data = await response.json();
            setApiKeys(data.items || []);
        } catch (error) {
            console.error(error);
        } finally {
            setKeysLoading(false);
        }
    }

    async function createApiKey(event) {
        event.preventDefault();

        try {
            const csrfToken = await getCsrfToken();

            const payload = {
                comment: comment,
                expiresAt: new Date(expiresAt).toISOString(),
                userScopes: [],
                namespaceScopes: [],
            };

            const response = await fetch(
                "/pid/profile/keys",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken,
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                console.error(
                    "Failed to create API key:",
                    errorData
                );

                throw new Error("Failed to create API key");
            }

            const data = await response.json();

            // The raw key is returned only once.
            setNewKey(data);

            setComment("");
            setExpiresAt("");
            setShowCreateForm(false);

            await loadApiKeys();
        } catch (error) {
            console.error(error);
            alert("Failed to create API key.");
        }
    }

    async function getCsrfToken() {
        const response = await fetch(
            "/pid/csrf",
            {
                credentials: "include",
            }
        );

        if (!response.ok) {
            throw new Error("Failed to get CSRF token");
        }

        const data = await response.json();

        return data.csrfToken;
    }



    async function revokeApiKey(keyId) {
        const confirmed = window.confirm(
            "Are you sure you want to revoke this API key?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const csrfToken = await getCsrfToken();

            const response = await fetch(
                "/pid/profile/keys/revoke",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken,
                    },
                    body: JSON.stringify({
                        id: keyId,
                    }),
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);

                console.error(
                    "Failed to revoke API key:",
                    errorData
                );

                throw new Error("Failed to revoke API key");
            }

            setApiKeys((currentKeys) =>
                currentKeys.filter((key) => key.id !== keyId)
            );
        } catch (error) {
            console.error(error);
            alert("Failed to revoke API key.");
        }
    }

    if (loading) {
        return <h2>{t("loading")}</h2>;
    }

    if (!user) {
        return <h2>{t("unableToLoadProfile")}</h2>;
    }

    return (
        <>
            <Navbar user={user} />

            <div className="profile-page">
                <h1>{t("profile")}</h1>

                <div className="profile-card">
                    <div className="profile-icon-large">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            width="60"
                            height="60"
                        >
                            <circle
                                cx="12"
                                cy="8"
                                r="4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                            <path
                                d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                    <p>
                        <strong>{t("username")}:</strong>{" "}
                        {user.display_username}
                    </p>

                    <p>
                        <strong>{t("superuser")}:</strong>{" "}
                        {user.is_superuser ? "Yes" : "No"}
                    </p>
                </div>

                <div className="profile-card api-keys-section">
                    <div className="api-keys-header">
                        <h2>{t("apiKeys")}</h2>

                        <button
                            onClick={() =>
                                setShowCreateForm(!showCreateForm)
                            }
                        >
                            {showCreateForm
                                ? t("cancel")
                                : t("createApiKey")}
                        </button>
                    </div>

                    {showCreateForm && (
                        <form onSubmit={createApiKey}>
                            <div>
                                <label>
                                    {t("comment")}
                                    <input
                                        type="text"
                                        value={comment}
                                        onChange={(event) =>
                                            setComment(event.target.value)
                                        }
                                        placeholder={t("ciDeploymentKey")}
                                        required
                                    />
                                </label>
                            </div>

                            <div>
                                <label>
                                    {t("expiresAt")}
                                    <input
                                        type="datetime-local"
                                        value={expiresAt}
                                        onChange={(event) =>
                                            setExpiresAt(event.target.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>

                            <button type="submit">
                                {t("createApiKey")}
                            </button>
                        </form>
                    )}

                    {newKey && (
                        <div className="new-api-key">
                            <h3>{t("apiKeyCreated")}</h3>

                            <p>
                                {t("copyApiKeyWarning")}
                            </p>

                            <code>{newKey.key}</code>

                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(
                                        newKey.key
                                    );
                                }}
                            >
                                {t("copyApiKey")}
                            </button>

                            <button
                                onClick={() => setNewKey(null)}
                            >
                                {t("iHaveCopiedTheKey")}
                            </button>
                        </div>
                    )}

                    {keysLoading ? (
                        <p>Loading API keys...</p>
                    ) : apiKeys.length === 0 ? (
                        <p>{t("noApiKeys")}</p>
                    ) : (
                        <div className="api-key-list">
                            {apiKeys.map((key) => (
                                <div
                                    className="api-key-item"
                                    key={key.id}
                                >
                                    <div>
                                        <strong>
                                            {key.comment || "Unnamed key"}
                                        </strong>

                                        <p>
                                            {t("dateCreated")}:{" "}
                                            {key.createdAt
                                                ? new Date(
                                                      key.createdAt
                                                  ).toLocaleString()
                                                : "Unknown"}
                                        </p>

                                        <p>
                                            {t("expiresAt")}:{" "}
                                            {key.expiresAt
                                                ? new Date(
                                                      key.expiresAt
                                                  ).toLocaleString()
                                                : "Never"}
                                        </p>

                                        <p>
                                            ID: {key.id}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() =>
                                            revokeApiKey(key.id)
                                        }
                                    >
                                        {t("revokeApiKey")}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button onClick={() => navigate("/dashboard")}>
                    {t("backToDashboard")}
                </button>
            </div>

            <Footer />
        </>
    );
}
