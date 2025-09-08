import { createSlice } from '@reduxjs/toolkit';
import { AuthApis } from '../Posts/postApi'; // ✅ adjust if needed

// Load user and token from localStorage
const userFromStorage = localStorage.getItem('user')
  ? JSON.parse(localStorage.getItem('user'))
  : null;

const tokenFromStorage = localStorage.getItem('token')
  ? localStorage.getItem('token')
  : null;

const initialState = {
  user: userFromStorage,
  token: tokenFromStorage,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Save user + token (if applicable)
    setUser(state, action) {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token || null;
      localStorage.setItem('user', JSON.stringify(user));
      if (token) localStorage.setItem('token', token);
    },

    // Clear user + token
    clearUser(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
  },

  extraReducers: (builder) => {
    // When OTP verification is successful, save user and token
    builder.addMatcher(
      AuthApis.endpoints.verify.matchFulfilled,
      (state, action) => {
        const { user, token } = action.payload;
        state.user = user;
        state.token = token;
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', token);
      }
    );
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;
