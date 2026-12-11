import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../api/client";
import type { RootState } from "./store";

export interface Loan {
    id: number;
    bookId: number;
    bookTitle?: string;
    memberName: string;
    memberEmail: string;
    borrowedAt: string;
    // loanDate: string;
    dueDate?: string;
    // returnDate: string | null;
    returnedAt: string | null;
    status?: "ACTIVE" | "RETURNED";
}

export interface CreateLoanPayload {
    bookId: number;
    memberName: string;
    memberEmail: string;
    dueDate: string;
}

export interface LoansState {
    items: Loan[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: LoansState = {
    items: [],
    status: "idle",
    error: null,
};

export const fetchLoans = createAsyncThunk<
Loan[],
void,
{ state: RootState; rejectValue: string }
>("loans/fetchAll", async (_, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Loan[]>("/api/loans", { method: "GET" }, token);
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

export const borrowBook = createAsyncThunk<
Loan,
CreateLoanPayload,
{ state: RootState; rejectValue: string }
>("loans/borrow", async (payload, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Loan>(
            "/api/loans",
            {
                method: "POST",
                body: JSON.stringify(payload),
            },
            token
        );
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

export const returnLoan = createAsyncThunk<
Loan,
number,
{ state: RootState; rejectValue: string }
>("loans/return", async (loanId, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Loan>(
            `/api/loans/${loanId}/return`,
            { method: "PATCH" },
            token
        );
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

const loansSlice = createSlice({
    name: "loans",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchLoans.pending, (state) => {
            state.status = "loading";
            state.error = null;
        })
        .addCase(fetchLoans.fulfilled, (state, action) => {
            state.status = "succeeded";
            state.items = action.payload;
        })
        .addCase(fetchLoans.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload || "Failed to load loans";
        })
        .addCase(borrowBook.fulfilled, (state, action) => {
            state.items.unshift(action.payload);
            state.error = null;
        })
        .addCase(borrowBook.rejected, (state, action) => {
            state.error = action.payload || "Could not issue loan";
        })
        .addCase(returnLoan.fulfilled, (state, action) => {
            const idx = state.items.findIndex((l) => l.id === action.payload.id);
            if (idx !== -1) {
                state.items[idx] = action.payload;
            }
            state.error = null;
        })
        .addCase(returnLoan.rejected, (state, action) => {
            state.error = action.payload || "Could not return loan";
        });
    },
});

export default loansSlice.reducer;
