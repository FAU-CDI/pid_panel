import { Link, useLocation } from "react-router-dom";
import "./Breadcrumbs.css";

function Breadcrumbs() {
    const location = useLocation();
    const parts = location.pathname.split("/").filter(Boolean);

    const breadcrumbs = [];

    // Dashboard
    breadcrumbs.push({
        label: "Dashboard",
        path: "/dashboard",
    });

    // Profile
    if (parts[0] === "profile") {
        breadcrumbs.push({
            label: "Profile",
            path: null,
        });
    }

    // Namespace pages
    else if (parts[0] === "namespaces") {
        if (parts[1] === "create") {
            breadcrumbs.push({
                label: "Create Namespace",
                path: null,
            });
        } else if (parts[1]) {
            const namespaceId = parts[1];

            breadcrumbs.push({
                label: `Namespace ${namespaceId}`,
                path: `/namespaces/${namespaceId}`,
            });

            if (parts[2] === "edit") {
                breadcrumbs.push({
                    label: "Edit Namespace",
                    path: null,
                });
            } else if (parts[2] === "manage") {
                breadcrumbs.push({
                    label: "Manage Namespace",
                    path: null,
                });
            } else if (parts[2] === "resources") {
                if (parts[3] === "create") {
                    breadcrumbs.push({
                        label: "Create PID",
                        path: null,
                    });
                } else if (parts[3]) {
                    const pid = parts[3];

                    breadcrumbs.push({
                        label: `PID ${pid}`,
                        path: `/namespaces/${namespaceId}/resources/${pid}`,
                    });

                    if (parts[4] === "edit") {
                        breadcrumbs.push({
                            label: "Edit PID",
                            path: null,
                        });
                    } else if (parts[4] === "delete") {
                        breadcrumbs.push({
                            label: "Delete PID",
                            path: null,
                        });
                    }
                }
            }
        }
    }

    // Hide breadcrumbs on login
    if (parts.length === 0) {
        return null;
    }

    return (
        <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1;

                return (
                    <span className="breadcrumb-item" key={index}>
                        {item.path && !isLast ? (
                            <Link to={item.path}>{item.label}</Link>
                        ) : (
                            <span className={isLast ? "current-page" : ""}>
                                {item.label}
                            </span>
                        )}

                        {!isLast && (
                            <span className="breadcrumb-separator">
                                &gt;
                            </span>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}

export default Breadcrumbs;