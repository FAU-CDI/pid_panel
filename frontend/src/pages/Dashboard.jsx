import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Navbar from "../components/Navbar";
import NamespaceCard from "../components/NamespaceCard";
import Pagination from "../components/Pagination";
import Footer from "../components/Footer";

import { getCookie } from "../utils/csrf";

import "../styles/Dashboard.css";

export default function Dashboard() {

    const navigate = useNavigate();
    const { t } = useTranslation();

    const [user, setUser] = useState(null);
    const [namespaces, setNamespaces] = useState([]);
    const [loading, setLoading] = useState(true);

    const [offset, setOffset] = useState(0);
    const [nextOffset, setNextOffset] = useState(null);
    const [previousOffset, setPreviousOffset] = useState(null);
    const [total, setTotal] = useState(0);
    const [limit, setLimit] = useState(3);

    async function loadData(currentOffset = 0) {

        setLoading(true);

        try {

            const [userResponse, namespaceResponse] = await Promise.all([

                fetch("/pid/me", {
                    credentials: "include",
                }),

                fetch(
                    `/pid/namespaces?offset=${currentOffset}`,
                    {
                        credentials: "include",
                    }
                )

            ]);

            if (!userResponse.ok || !namespaceResponse.ok) {
                navigate("/");
                return;
            }

            const userData = await userResponse.json();
            const namespaceData = await namespaceResponse.json();

            setUser(userData);
            setNamespaces(namespaceData.results);

            setNextOffset(namespaceData.next_offset);
            setPreviousOffset(namespaceData.previous_offset);
            setTotal(namespaceData.total);
            setLimit(namespaceData.limit);

            setOffset(namespaceData.offset);

        }

        catch (err) {
            console.error(err);
        }

        finally {
            setLoading(false);
        }

    }

    useEffect(() => {
        loadData(offset);
    }, []);

    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(total / limit);

    async function logout() {

        await fetch(
            `${API_BASE_URL}/auth/logout/`,
            {
                credentials: "include",
            }
        );

        navigate("/");

    }

    if (loading) {
        return <h2 className="loading">{t("loading")}</h2>;
    }

    return (

        <>

            <Navbar
                user={user}
                onLogout={logout}
            />

            <div className="dashboard">

                <h1>{t("yourNamespaces")}</h1>

                <p>{t("namespaceInfo")}</p>

                <div className="namespace-grid">

                    {namespaces.length === 0 ? (

                        <p>{t("noNamespaces")}</p>

                    ) : (

                        namespaces.map((ns) => (

                            <NamespaceCard
                                key={ns.id}
                                namespace={ns}
                            />

                        ))

                    )}

                </div>

                {total > 0 && (
                    <p className="page-number">
                        {t("page")} {currentPage} {t("of")} {totalPages}
                    </p>
                )}
                
                <Pagination
                    previousOffset={previousOffset}
                    nextOffset={nextOffset}
                    onPageChange={loadData}
                />

                <button
                    className="create-button"
                    onClick={() => navigate("/namespaces/create")}
                >
                    + {t("createNamespace")}
                </button>

            </div>

            <Footer />

        </>

    );

}