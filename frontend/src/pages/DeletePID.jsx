import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/DeletePID.css";
import { getCookie } from "../utils/csrf";
import { useTranslation } from "react-i18next";

export default function DeletePID() {

    const { id, pid } = useParams();

    const navigate = useNavigate();

    const [resource, setResource] = useState(null);

    const [error, setError] = useState("");

    const [user, setUser] = useState(null);
    const { t } = useTranslation();

    useEffect(() => {
    
            loadUser();
    
        }, []);
    
    
    async function loadUser() {

        try {

            const response = await fetch(
                "/pid/me",
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {
                navigate("/");
                return;
            }

            const data = await response.json();

            setUser(data);

        } catch {

            navigate("/");

        }

    }

    
    useEffect(() => {
        loadPID();
    }, []);

    async function loadPID() {

        try {

            const response = await fetch(
                `/pid/namespaces/${id}/resources/${pid}`,
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {

                navigate(`/namespaces/${id}`);

                return;

            }

            const data = await response.json();

            setResource(data);

        }
        catch {

            navigate(`/namespaces/${id}`);

        }

    }

    async function deletePID() {

        setError("");

        try {

            const response = await fetch(
                `/pid/namespaces/${id}/resources/${pid}`,
                {
                    method: "DELETE",
                    credentials: "include",
                    headers: { "X-CSRFToken": getCookie("csrftoken"), },
                }
            );

            if (!response.ok) {

                throw new Error();

            }

            navigate(`/namespaces/${id}`);

        }
        catch {

            setError("Unable to delete PID.");

        }

    }

    if (!resource) {

        return <h2>{t("loading")}</h2>;

    }

    return (

        <>

            <Navbar user={user} />

            <div className="delete-container">

                <h1>{t("deletePID")}</h1>

                <p>
                    {t("deleteConfirmation")}
                    <strong> {resource.pid}</strong>?
                </p>

                <p> 
                    (
                    <strong>Namespace:</strong>{" "}
                    {id}
                    )
                </p>

                <p>
                    <strong>{t("pidTags")}:</strong>{" "}
                    {resource.tags?.join(", ") || ""}
                </p>

                <div className="buttons">

                    <button
                        className="delete"
                        onClick={deletePID}
                    >
                        {t("delete")}
                    </button>

                    <button
                        className="cancel"
                        onClick={() =>
                            navigate(`/namespaces/${id}`)
                        }
                    >
                        {t("cancel")}
                    </button>

                </div>

                {error && (
                    <p className="error">
                        {error}
                    </p>
                )}

            </div>

            <Footer />

        </>

    );

}