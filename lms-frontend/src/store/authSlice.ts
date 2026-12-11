import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { apiFetch } from "../api/client";

export interface LoginResponse {
    token: string;
    username: string;
    role: "ROLE_ADMIN" | "ROLE_LIBRARIAN";
}

export interface AuthState {
    token: string | null;
    username: string | null;
    role: "ROLE_ADMIN" | "ROLE_LIBRARIAN" | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: AuthState = {
    token: localStorage.getItem("lms_token"),
    username: localStorage.getItem("lms_username"),
    role: (localStorage.getItem("lms_role") as AuthState["role"]) || null,
    status: "idle",
    error: null,
};

export const loginUser = createAsyncThunk<
LoginResponse,
{ username: string; password: string },
{ rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
    try {
        return await apiFetch<LoginResponse>("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    } catch (err) {
        return rejectWithValue((err as Error).message);
    }
});

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout(state, action: PayloadAction<string | undefined>) {
            state.token = null;
            state.username = null;
            state.role = null;
            state.status = "idle";
            state.error = action.payload ?? null;
            localStorage.removeItem("lms_token");
            localStorage.removeItem("lms_username");
            localStorage.removeItem("lms_role");
        },
    },
    extraReducers: (builder) => {
        builder
        .addCase(loginUser.pending, (state) => {
            state.status = "loading";
            state.error = null;
        })
        .addCase(loginUser.fulfilled, (state, action) => {
            state.status = "succeeded";
            state.token = action.payload.token;
            state.username = action.payload.username;
            state.role = action.payload.role;
            localStorage.setItem("lms_token", action.payload.token);
            localStorage.setItem("lms_username", action.payload.username);
            localStorage.setItem("lms_role", action.payload.role);
        })
        .addCase(loginUser.rejected, (state, action) => {
            state.status = "failed";
            state.error = action.payload || "Login failed";
        });
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
