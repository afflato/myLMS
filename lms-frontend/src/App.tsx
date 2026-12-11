import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import BooksPage from "./pages/BooksPage";
import LoansPage from "./pages/LoansPage";
import LoginPage from "./pages/LoginPage";
import UsersPage from "./pages/UsersPage";
import { logout } from "./store/authSlice";
import { useAppDispatch, useAppSelector } from "./store/store";

export default function App() {
  const dispatch = useAppDispatch();
  const { token, username, role } = useAppSelector((state) => state.auth);

  if (!token) {
    return <LoginPage />;
  }

  const isAdmin = role === "ROLE_ADMIN";

  const tabStyle = ({ isActive }: { isActive: boolean }) => ({
    padding: "0.6rem 1.1rem",
    textDecoration: "none",
    fontWeight: isActive ? 600 : 400,
    borderBottom: isActive ? "2px solid #38bdf8" : "2px solid transparent",
    color: isActive ? "#38bdf8" : "#cbd5e1",
  });

  return (
    <div style={{ maxWidth: 960, margin: "2rem auto", fontFamily: "sans-serif" }}>
    <header
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
    >
    <h1>Library Management System</h1>
    <div>
    <span style={{ marginRight: "1rem" }}>
    {username}
    {/* (<strong>{role}</strong>) */}
    </span>
    <button onClick={() => dispatch(logout())}>Logout</button>
    </div>
    </header>

    <nav
    style={{
      display: "flex",
      gap: "0.5rem",
      borderBottom: "1px solid #334155",
      marginTop: "1rem",
    }}
    >

    <NavLink to="/books" style={tabStyle}>
    Books
    </NavLink>
    <NavLink to="/loans" style={tabStyle}>
    Loans
    </NavLink>
    {isAdmin && (
      <NavLink to="/users" style={tabStyle}>
      Users
      </NavLink>
    )}
    </nav>

    <Routes>
    <Route path="/" element={<Navigate to="/books" replace />} />
    <Route path="/books" element={<BooksPage />} />
    <Route path="/loans" element={<LoansPage />} />
    <Route
    path="/users"
    element={isAdmin ? <UsersPage /> : <Navigate to="/books" replace />}
    />
    <Route path="*" element={<Navigate to="/books" replace />} />
    </Routes>
    </div>
  );
}
