import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import authReducer from "./authSlice";
import booksReducer from "./booksSlice";
import loansReducer from "./loansSlice";
import usersReducer from "./usersSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        books: booksReducer,
        loans: loansReducer,
        users: usersReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
