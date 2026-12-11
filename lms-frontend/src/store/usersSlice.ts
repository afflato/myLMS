import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../api/client";
import type { RootState } from "./store";

export interface StaffUser {
    id: number;
    username: string;
    fullName?: string;
    role: "ROLE_ADMIN" | "ROLE_LIBRARIAN";
    active: boolean;
}

export interface UsersState {
    items: StaffUser[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: UsersState = {
    items: [],
    status: "idle",
    error: null,
};

export const fetchUsers = createAsyncThunk<
StaffUser[],
void,
{ state: RootState; rejectValue: string }
>("users/fetchAll", async (_, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<StaffUser[]>("/api/users", { method: "GET" }, token);
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

export const toggleUserActive = createAsyncThunk<
StaffUser,
number,
{ state: RootState; rejectValue: string }
>("users/toggleActive", async (userId, { getState, rejectWithValue }) => {
    try {
        const token = getState().auth.token;
        return await apiFetch<StaffUser>(
            `/api/users/${userId}/toggle-active`,
            { method: "PATCH" },
            token
        );
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

const usersSlice = createSlice({
    name: "users",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchUsers.pending, (state) => {
            state.status = "loading";
            state.error = null;
        })
        .addCase(fetchUsers.fulfilled, (state, action) => {
            state.status = "succeeded";
            state.items = action.payload;
        })
        .addCase(fetchUsers.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload || "Failed to load users";
        })
        .addCase(toggleUserActive.fulfilled, (state, action) => {
            const idx = state.items.findIndex((u) => u.id === action.payload.id);
            if (idx !== -1) {
                state.items[idx] = action.payload;
            }
            state.error = null;
        })
        .addCase(toggleUserActive.rejected, (state, action) => {
            state.error = action.payload || "Failed to toggle user status";
        });
    },
});

export default usersSlice.reducer;
