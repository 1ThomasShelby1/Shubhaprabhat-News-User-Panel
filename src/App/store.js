import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../Features/auth/authSlice';
import { categoryApi } from "../Features/Categories/categoryApi";
import { AuthApis } from "../Features/Posts/postApi";
import { saveNewApi } from '../Features/Categories/apiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer, // login user data here
    [categoryApi.reducerPath]: categoryApi.reducer,
    [AuthApis.reducerPath]: AuthApis.reducer,
    [saveNewApi.reducerPath]: saveNewApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(categoryApi.middleware)
      .concat(AuthApis.middleware)
      .concat(saveNewApi.middleware),
});
