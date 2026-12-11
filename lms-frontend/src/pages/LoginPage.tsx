import { useState } from "react";
import type { FormEvent } from "react";
import { loginUser } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/store";

export default function LoginPage() {
    const dispatch = useAppDispatch();
    const { status, error } = useAppSelector((state) => state.auth);
    const [username, setUsername] = useState("admin");
    const [password, setPassword] = useState("ChangeMe@123");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        dispatch(loginUser({ username, password }));
    };

    return (
        <div style={{ maxWidth: 380, margin: "4rem auto", fontFamily: "sans-serif" }}>
        <h2>Library Staff Login</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
        <label>
        Username
        <input
        style={{ display: "block", width: "100%", padding: "0.5rem" }}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        />
        </label>
        <label>
        Password
        <input
        type="password"
        style={{ display: "block", width: "100%", padding: "0.5rem" }}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        />
        </label>
        <button
        type="submit"
        disabled={status === "loading"}
        style={{ padding: "0.6rem", cursor: "pointer" }}
        >
        {status === "loading" ? "Signing in..." : "Sign In"}
        </button>
        </form>
        {error && <p style={{ color: "crimson", marginTop: "0.75rem" }}>{error}</p>}
        </div>
    );
}
