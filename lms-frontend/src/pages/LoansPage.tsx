import { useEffect, useState, type FormEvent } from "react";
import { fetchBooks } from "../store/booksSlice";
import { borrowBook, fetchLoans, returnLoan } from "../store/loansSlice";
import { useAppDispatch, useAppSelector } from "../store/store";
import { formatDateTime } from "../utils/dateUtils";


export default function LoansPage() {
    const dispatch = useAppDispatch();
    const { items: loans, status, error } = useAppSelector((state) => state.loans);
    const books = useAppSelector((state) => state.books.items);

    const [selectedBookId, setSelectedBookId] = useState<number | "">("");
    const [memberName, setMemberName] = useState("");
    const [memberEmail, setMemberEmail] = useState("");
    const [dueDate, setDueDate] = useState("");
    const today = new Date().toISOString().slice(0, 10);

    useEffect(() => {
        dispatch(fetchLoans());
        dispatch(fetchBooks());
    }, [dispatch]);

    const availableBooks = books.filter((b) => b.availableCopies > 0);

    const handleIssueLoan = async (e: FormEvent) => {
        e.preventDefault();
        const normalizedName = memberName.trim();
        const normalizedEmail = memberEmail.trim();
        if (!selectedBookId || !normalizedName || !normalizedEmail || !dueDate || dueDate < today) return;

        const result = await dispatch(
            borrowBook({
                bookId: Number(selectedBookId),
                memberName: normalizedName,
                memberEmail: normalizedEmail,
                dueDate,
            })
        );

        if (borrowBook.fulfilled.match(result)) {
            setMemberName("");
            setMemberEmail("");
            setDueDate("");
            setSelectedBookId("");
            dispatch(fetchBooks());
        }
    };

    const handleReturn = async (loanId: number) => {
        const result = await dispatch(returnLoan(loanId));
        if (returnLoan.fulfilled.match(result)) {
            dispatch(fetchBooks());
        }
    };

    return (
        <section style={{ marginTop: "1.5rem" }}>
        <h2>Loans & Circulation</h2>

        <form
        onSubmit={handleIssueLoan}
        style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "1.5rem",
        }}
        >
        <select
        value={selectedBookId}
        onChange={(e) =>
            setSelectedBookId(e.target.value ? Number(e.target.value) : "")
        }
        required
        >
        <option value="">-- Select Available Book --</option>
        {availableBooks.map((book) => (
            <option key={book.id} value={book.id}>
            {book.title} ({book.availableCopies} available)
            </option>
        ))}
        </select>

        <input
        placeholder="Member Name"
        value={memberName}
        onChange={(e) => setMemberName(e.target.value)}
        required
        />
        <input
        type="email"
        placeholder="Member Email"
        value={memberEmail}
        onChange={(e) => setMemberEmail(e.target.value)}
        required
        />
        <input
        type="date"
        value={dueDate}
        min={today}
        onChange={(e) => setDueDate(e.target.value)}
        required
        />

        <button type="submit">Issue Loan</button>
        </form>

        {status === "loading" && <p>Loading loans...</p>}
        {error && <p style={{ color: "crimson" }}>{error}</p>}

        <table
        border={1}
        cellPadding={8}
        style={{ borderCollapse: "collapse", width: "100%", textAlign: "left" }}
        >
        <thead>
        <tr>
        <th>Loan ID</th>
        <th>Book</th>
        <th>Member</th>
        <th>Email</th>
        <th>Loan Date</th>
        <th>Status</th>
        <th>Action</th>
        </tr>
        </thead>
        <tbody>
        {loans.map((loan) => {
            const isReturned = Boolean(loan.returnedAt) || loan.status === "RETURNED";
            return (
                <tr key={loan.id}>
                <td>{loan.id}</td>
                <td>{loan.bookTitle || `Book #${loan.bookId}`}</td>
                <td>{loan.memberName}</td>
                <td>{loan.memberEmail}</td>
                <td>{formatDateTime(loan.borrowedAt)}</td>
                <td>{isReturned ? `Returned (${formatDateTime(loan.returnedAt)})` : "Active"}</td>
                <td>
                {!isReturned ? (
                    <button onClick={() => handleReturn(loan.id)}>
                    Mark Returned
                    </button>
                ) : (
                    <span>—</span>
                )}
                </td>
                </tr>
            );
        })}
        {status === "succeeded" && loans.length === 0 && (
            <tr>
            <td colSpan={7}>No loans recorded yet.</td>
            </tr>
        )}
        </tbody>
        </table>
        </section>
    );
}
