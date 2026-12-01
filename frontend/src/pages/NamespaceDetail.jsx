import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";

import "../styles/NamespaceDetail.css";

import InfoTooltip from "../components/InfoTooltip";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";

export default function NamespaceDetail() {

    const { id } = useParams();

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [namespace, setNamespace] = useState(null);
    const [pids, setPids] = useState([]);

    const [nextOffset, setNextOffset] = useState(null);
    const [previousOffset, setPreviousOffset] = useState(null);
    const [offset, setOffset] = useState(0);
    const [total, setTotal] = useState(0);
    const [limit, setLimit] = useState(3);

    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        loadNamespace(0);
    }, []);

    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(total / limit);

    async function loadNamespace(offset) {

        setLoading(true);

        try {

            const [userResponse, resourceResponse] = await Promise.all([

                fetch(
                    "/pid/me",
                    {
                        credentials: "include",
                    }
                ),

                fetch(
                    `/pid/namespaces/${id}/resources?offset=${offset}`,
                    {
                        credentials: "include",
                    }
                )

            ]);

            if (!resourceResponse.ok) {
                navigate("/dashboard");
                return;
            }

            setUser(await userResponse.json());

            const data = await resourceResponse.json();

            setNamespace(data.namespace);
            setPids(data.results);
            setNextOffset(data.next_offset);
            setPreviousOffset(data.previous_offset);
            setOffset(data.offset);
            setTotal(data.total);
            setLimit(data.limit);

        }
        finally {
            setLoading(false);
        }
    }

    function canCreate() {
        return [
            "contributor",
            "editor",
            "manager"
        ].includes(namespace.role);
    }

    function canEdit() {
        return [
            "editor",
            "manager"
        ].includes(namespace.role);
    }

    function canEditNamespace() {
        return [
            "manager"
        ].includes(namespace.role);
    }



    if (loading || !namespace) {
        return <h2>Loading...</h2>;
    }

    return (
        <>
            <Navbar user={user} />

            <div className="namespace-page">

                <div className="namespace-header">

                    <p>
                        <b>Namespace ID: {namespace.id}</b>
                    </p>

                    <p>
                        {t("namespaceTags")}: {namespace.tags?.join(", ") || ""}
                    </p>

                    {canEdit() &&
                        <button
                            className="edit-tags-button"
                            onClick={() =>
                                navigate(`/namespaces/${id}/edit`)
                            }
                        >
                            {t("editNamespaceTags")}
                        </button>
                    }

                    <p>
                        {t("yourRole")}: {namespace.role}
                    </p>

                    <div className="mount-info">

                        <p>
                            <b>{t("mountInfo")}</b>
                        </p>

                        {namespace.mounts?.length > 0 ? (
                            <ul>
                                {namespace.mounts.map((mount, index) => (
                                    <li key={index}>
                                        <a
                                            href={mount}
                                            target="_blank"
                                            rel="noreferrer"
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

                </div>

                <table className="pid-table">

                    <thead>
                        <tr>

                            <th>
                                PID
                                <InfoTooltip text={t("pidTooltip")} />
                            </th>

                            <th>
                                {t("pidTags")}
                                <InfoTooltip text={t("pidTagsTooltip")} />
                            </th>

                            <th>
                                URL
                                <InfoTooltip text={t("pidUrlTooltip")} />
                            </th>

                        </tr>
                    </thead>

                    <tbody>

                        {pids.map(pid => (

                            <tr key={pid.pid}>

                                <td>
                                    <button
                                        className="pid-link"
                                        onClick={() =>
                                            navigate(
                                                `/namespaces/${id}/resources/${pid.pid}`
                                            )
                                        }
                                    >
                                        {pid.pid}
                                    </button>
                                </td>

                                <td>
                                    {pid.tags?.join(", ") || ""}
                                </td>

                                <td>
                                    <a
                                        href={pid.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {pid.url}
                                    </a>
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {total > 0 && (
                    <p className="page-number">
                        {t("page")} {currentPage} {t("of")} {totalPages}
                    </p>
                )}

                <Pagination
                    previousOffset={previousOffset}
                    nextOffset={nextOffset}
                    onPageChange={loadNamespace}
                />

                {canCreate() &&
                    <button
                        className="create-pid"
                        onClick={() =>
                            navigate(
                                `/namespaces/${id}/resources/create`
                            )
                        }
                    >
                        {t("createPID")}
                    </button>
                }

            </div>

            <Footer />
        </>
    );
}