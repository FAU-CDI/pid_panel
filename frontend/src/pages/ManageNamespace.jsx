import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "../styles/ManageNamespace.css";

const ROLE_OPTIONS = [
    { value: "manager", label: "Manager" },
    { value: "editor", label: "Editor" },
    { value: "contributor", label: "Contributor" },
];

export default function ManageNamespace() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [roles, setRoles] = useState([]);
    const [currentGoUsername, setCurrentGoUsername] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingUser, setEditingUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("contributor");

    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searchPerformed, setSearchPerformed] = useState(false);
    const [searching, setSearching] = useState(false);

    const [assignRoles, setAssignRoles] = useState({});
    const [savingUsername, setSavingUsername] = useState(null);

    const rolesUrl =
        `/pid/resolver/namespaces/${encodeURIComponent(id)}/roles`;

    function getCsrfToken() {
        const cookie = document.cookie
            .split("; ")
            .find((item) => item.startsWith("csrftoken="));

        return cookie
            ? decodeURIComponent(cookie.substring("csrftoken=".length))
            : "";
    }

    async function checkResponse(response) {
        if (response.status === 401) {
            throw new Error("Please log in to continue.");
        }

        if (response.status === 403) {
            throw new Error(
                "You are not authorized to manage roles in this namespace."
            );
        }

        if (!response.ok) {
            let message = `Request failed (${response.status}).`;

            try {
                const data = await response.json();
                message =
                    data.detail ||
                    data.error ||
                    data.message ||
                    message;
            } catch {
            }

            throw new Error(message);
        }

        return response;
    }

    const fetchRoles = useCallback(async (signal) => {
        const response = await fetch(rolesUrl, {
            credentials: "include",
            headers: { Accept: "application/json" },
            signal,
        });

        await checkResponse(response);

        const data = await response.json();
        const roleItems = Array.isArray(data) ? data : (data.items ?? []);
        setRoles(
            roleItems.filter(
                (entry) =>
                    entry.role &&
                    entry.role.toLowerCase() !== "none"
            )
        );
    }, [rolesUrl]);

    const fetchCurrentUser = useCallback(async () => {
        const response = await fetch("/pid/me", {
            credentials: "include",
            headers: { Accept: "application/json" },
        });

        await checkResponse(response);

        const data = await response.json();
        const username =
            data.go_username ??
            data.user?.go_username;

        if (!username) {
            throw new Error(
                "Could not determine the logged-in user's Go username. " +
                "Make sure /pid/me returns go_username."
            );
        }

        setCurrentGoUsername(username);
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function loadPage() {
            setLoading(true);
            setError("");

            try {
                await Promise.all([
                    fetchRoles(controller.signal),
                    fetchCurrentUser(),
                ]);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadPage();

        return () => controller.abort();
    }, [fetchRoles, fetchCurrentUser]);

    // Accommodate either "username" or "go_username" in API responses.
    function getGoUsername(user) {
        return user?.go_username ?? user?.username ?? "";
    }

    function isCurrentUser(username) {
        return (
            username?.toLowerCase() ===
            currentGoUsername?.toLowerCase()
        );
    }

    // Search Go usernames through the Django proxy.
    async function handleSearch(event) {
        event.preventDefault();

        const query = searchTerm.trim();

        if (!query) {
            setError("Enter a username to search.");
            return;
        }

        setError("");
        setSuccess("");
        setSearching(true);
        setSearchPerformed(true);
        setSearchResults([]);

        try {
            const response = await fetch(
                `/pid/users/autocomplete?q=${encodeURIComponent(query)}`,
                {
                    credentials: "include",
                    headers: { Accept: "application/json" },
                }
            );

            await checkResponse(response);

            const data = await response.json();
            setSearchResults(data.items ?? []);
        } catch (err) {
            setError(err.message || "Failed to search users.");
        } finally {
            setSearching(false);
        }
    }

    function getExistingRole(user) {
        const username = getGoUsername(user);

        return roles.find(
            (entry) => getGoUsername(entry) === username
        );
    }

    async function sendRoleRequest(method, targetUsername, role) {
        const options = {
            method,
            credentials: "include",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "X-CSRFToken": getCsrfToken(),
            },
            body: JSON.stringify({
                target_username: targetUsername,
                ...(role ? { role } : {}),
            }),
        };

        const response = await fetch(rolesUrl, options);
        await checkResponse(response);
    }

    async function handleSaveRole(targetUsername) {
        if (isCurrentUser(targetUsername)) {
            setError("You cannot change your own role.");
            return;
        }

        if (!selectedRole) {
            setError("Select a valid role.");
            return;
        }

        setSavingUsername(targetUsername);
        setError("");
        setSuccess("");

        try {
            await sendRoleRequest("PUT", targetUsername, selectedRole);
            setEditingUser(null);
            setSuccess(`Role saved for ${targetUsername}.`);
            await fetchRoles();
        } catch (err) {
            setError(err.message || "Failed to save the role.");
        } finally {
            setSavingUsername(null);
        }
    }

    async function handleDeleteRole(targetUsername) {
        if (isCurrentUser(targetUsername)) {
            setError("You cannot remove your own role.");
            return;
        }

        const confirmed = window.confirm(
            `Remove ${targetUsername}'s explicit role from this namespace?`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");
        setSavingUsername(targetUsername);

        try {
            await sendRoleRequest("DELETE", targetUsername);

            setRoles((previousRoles) =>
                previousRoles.filter(
                    (entry) =>
                        getGoUsername(entry) !== targetUsername
                )
            );

            if (editingUser === targetUsername) {
                setEditingUser(null);
            }

            setSuccess(`Role removed for ${targetUsername}.`);
            await fetchRoles();
        } catch (err) {
            setError(err.message || "Failed to remove the role.");
        } finally {
            setSavingUsername(null);
        }
    }

    function startEditing(entry) {
        const username = getGoUsername(entry);

        if (isCurrentUser(username)) {
            setError("You cannot edit your own role.");
            return;
        }

        setError("");
        setSuccess("");
        setEditingUser(username);
        setSelectedRole(entry.role);
    }

    async function handleAssignRole(user) {
        const username = getGoUsername(user);

        if (isCurrentUser(username)) {
            setError("You cannot assign a role to yourself.");
            return;
        }

        const role = assignRoles[username] || "contributor";
        await handleSaveRoleWithValue(username, role);
    }

    async function handleSaveRoleWithValue(targetUsername, role) {
        if (isCurrentUser(targetUsername)) {
            setError("You cannot change your own role.");
            return;
        }

        setSavingUsername(targetUsername);
        setError("");
        setSuccess("");

        try {
            await sendRoleRequest("PUT", targetUsername, role);
            setSuccess(`Role saved for ${targetUsername}.`);
            await fetchRoles();
        } catch (err) {
            setError(err.message || "Failed to save the role.");
        } finally {
            setSavingUsername(null);
        }
    }

    return (
        <main className="manage-namespace">
            <button
                type="button"
                className="back-button"
                onClick={() => navigate(-1)}
            >
                ← Back
            </button>

            <h1>Manage Namespace</h1>

            <p>
                <strong>Namespace:</strong> {id}
            </p>

            {error && (
                <div className="error-message" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success-message" role="status">
                    {success}
                </div>
            )}

            <section className="user-search-section">
                <h2>Search Users</h2>

                <form onSubmit={handleSearch}>
                    <label htmlFor="username-search">
                        Go username prefix
                    </label>

                    <div className="user-search-controls">
                        <input
                            id="username-search"
                            type="search"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            placeholder="Enter a Go username..."
                        />

                        <button
                            type="submit"
                            disabled={searching || !searchTerm.trim()}
                        >
                            {searching ? "Searching..." : "Search"}
                        </button>
                    </div>
                </form>

                {searchPerformed &&
                    !searching &&
                    searchResults.length === 0 && (
                        <p>No matching users found.</p>
                    )}

                {searchResults.length > 0 && (
                    <>
                        <h3>Search Results</h3>

                        <table className="roles-table">
                            <thead>
                                <tr>
                                    <th>Go Username</th>
                                    <th>Current Role</th>
                                    <th>Role to Assign</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {searchResults.map((user) => {
                                    const username = getGoUsername(user);
                                    const existingRole = getExistingRole(user);
                                    const ownUser = isCurrentUser(username);
                                    const busy = savingUsername === username;
                                    const roleValue =
                                        assignRoles[username] ||
                                        existingRole?.role ||
                                        "contributor";

                                    return (
                                        <tr key={username}>
                                            <td>
                                                {username}
                                                {ownUser && " (You)"}
                                            </td>

                                            <td>
                                                {existingRole?.role || "None"}
                                            </td>

                                            <td>
                                                <select
                                                    value={roleValue}
                                                    disabled={ownUser || busy}
                                                    onChange={(event) =>
                                                        setAssignRoles(
                                                            (previous) => ({
                                                                ...previous,
                                                                [username]:
                                                                    event.target.value,
                                                            })
                                                        )
                                                    }
                                                >
                                                    {ROLE_OPTIONS.map((role) => (
                                                        <option
                                                            key={role.value}
                                                            value={role.value}
                                                        >
                                                            {role.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td>
                                                {ownUser ? (
                                                    <span>
                                                        Own roles cannot be
                                                        changed.
                                                    </span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            handleAssignRole(user)
                                                        }
                                                    >
                                                        {busy
                                                            ? "Saving..."
                                                            : existingRole
                                                              ? "Update Role"
                                                              : "Assign Role"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </>
                )}
            </section>

            <section>
                <h2>Assigned Roles</h2>

                {loading && <p>Loading namespace roles...</p>}

                {!loading && roles.length === 0 && !error && (
                    <p>No explicit roles have been assigned to users.</p>
                )}

                {!loading && roles.length > 0 && (
                    <table className="roles-table">
                        <thead>
                            <tr>
                                <th>Go Username</th>
                                <th>Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {roles.map((entry) => {
                                const username = getGoUsername(entry);
                                const ownRole = isCurrentUser(username);
                                const isEditing = editingUser === username;
                                const busy = savingUsername === username;

                                return (
                                    <tr key={username}>
                                        <td>
                                            {username}
                                            {ownRole && " (You)"}
                                        </td>

                                        <td>
                                            {isEditing ? (
                                                <select
                                                    value={selectedRole}
                                                    onChange={(event) =>
                                                        setSelectedRole(
                                                            event.target.value
                                                        )
                                                    }
                                                    disabled={busy}
                                                >
                                                    {ROLE_OPTIONS.map((role) => (
                                                        <option
                                                            key={role.value}
                                                            value={role.value}
                                                        >
                                                            {role.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                entry.role
                                            )}
                                        </td>

                                        <td>
                                            {ownRole ? (
                                                <span>
                                                    Your own role cannot be
                                                    changed here.
                                                </span>
                                            ) : isEditing ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            handleSaveRole(username)
                                                        }
                                                    >
                                                        {busy ? "Saving..." : "Save"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            setEditingUser(null)
                                                        }
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            startEditing(entry)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            handleDeleteRole(username)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
}