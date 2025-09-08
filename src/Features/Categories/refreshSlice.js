import { createSlice } from '@reduxjs/toolkit';

const newsActionsSlice = createSlice({
  name: 'newsActions',
  initialState: {
    savedNewsUpdatedAt: Date.now(),
    likedNewsUpdatedAt: Date.now(),
  },
  reducers: {
    refreshSavedNews: (state) => {
      state.savedNewsUpdatedAt = Date.now();
    },
    refreshLikedNews: (state) => {
      state.likedNewsUpdatedAt = Date.now();
    },
  },
});

export const { refreshSavedNews, refreshLikedNews } = newsActionsSlice.actions;
export default newsActionsSlice.reducer;
