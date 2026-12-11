import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/store";
import { fetchUsers, toggleUserActive } from "../store/usersSlice";

export default function UsersPage() {
    const dispatch = useAppDispatch();
    const currentUsername = useAppSelector((state) => state.auth.username);
    const { items: users, status, error } = useAppSelector((state) => state.users);

    useEffect(() => {
        dispatch(fetchUsers());
    }, [dispatch]);

    return (
        <section style={{ marginTop: "1.5rem" }}>
        <h2>Staff User Management (Admin)</h2>

        {status === "loading" && <p>Loading staff accounts...</p>}
        {error && <p style={{ color: "crimson" }}>{error}</p>}

        <table
        border={1}
        cellPadding={8}
        style={{ borderCollapse: "collapse", width: "100%", textAlign: "left" }}
        >
        <thead>
        <tr>
        <th>ID</th>
        <th>Username</th>
        <th>Role</th>
        <th>Status</th>
        <th>Action</th>
        </tr>
        </thead>
        <tbody>
        {users.map((user) => {
            const isSelf = user.username === currentUsername;
            return (
                <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.role}</td>
                <td>{user.active ? "Active" : "Disabled"}</td>
                <td>
                <button
                disabled={isSelf}
                onClick={() => dispatch(toggleUserActive(user.id))}
                title={isSelf ? "You cannot disable your own account" : undefined}
                >
                {user.active ? "Disable" : "Activate"}
                </button>
                </td>
                </tr>
            );
        })}
        </tbody>
        </table>
        </section>
    );
}
