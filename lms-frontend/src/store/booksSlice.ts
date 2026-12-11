import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../api/client";
import type { RootState } from "./store";

export interface Book {
    id: number;
    title: string;
    author: string;
    isbn: string;
    category: string;
    totalCopies: number;
    availableCopies: number;
}

export interface NewBookPayload {
    title: string;
    author: string;
    isbn: string;
    category: string;
    totalCopies: number;
}

export interface UpdateBookPayload {
    id: number;
    data: NewBookPayload;
}

export interface BooksState {
    items: Book[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: BooksState = {
    items: [],
    status: "idle",
    error: null,
};

export const fetchBooks = createAsyncThunk<
Book[],
void,
{ state: RootState; rejectValue: string }
>("books/fetchAll", async (_, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Book[]>("/api/books", { method: "GET" }, token);
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

export const createBook = createAsyncThunk<
Book,
NewBookPayload,
{ state: RootState; rejectValue: string }
>("books/create", async (payload, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Book>(
            "/api/books",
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

export const updateBook = createAsyncThunk<
Book,
UpdateBookPayload,
{ state: RootState; rejectValue: string }
>("books/update", async ({ id, data }, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<Book>(
            `/api/books/${id}`,
            {
                method: "PUT",
                body: JSON.stringify(data),
            },
            token
        );
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

const booksSlice = createSlice({
    name: "books",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchBooks.pending, (state) => {
            state.status = "loading";
            state.error = null;
        })
        .addCase(fetchBooks.fulfilled, (state, action) => {
            state.status = "succeeded";
            state.items = action.payload;
        })
        .addCase(fetchBooks.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload || "Failed to load books";
        })
        .addCase(createBook.fulfilled, (state, action) => {
            state.items.push(action.payload);
        })
        .addCase(createBook.rejected, (state, action) => {
            state.error = action.payload || "Failed to add book";
        })
        .addCase(updateBook.fulfilled, (state, action) => {
            const idx = state.items.findIndex((b) => b.id === action.payload.id);
            if (idx !== -1) {
                state.items[idx] = action.payload;
            }
            state.error = null;
        })
        .addCase(updateBook.rejected, (state, action) => {
            state.error = action.payload || "Failed to update book";
        });
    },
});

export default booksSlice.reducer;
