import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const saveNewApi = createApi({
  reducerPath: 'saveNewApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://shubh-prabhat-news-backend.onrender.com',
  }),
  endpoints: (builder) => ({
    // Get all categories
    getAllCategories: builder.query({
      query: () => '/admin/categories/getall',
    }),

    // Get all saved news for a user
    getAllSaveNews: builder.query({
      query: (id) => `/admin/subcategories/getSavedProductsByUserId/${id}`,
    }),

    // Save news for a user
    statusSaveNews: builder.mutation({
      query: ({ id, userId, status }) => ({
        url: `/admin/subcategories/statusSave/${id}`,
        method: 'PUT',
        body: { userId, status },
        headers: { 'Content-Type': 'application/json' },
      }),
    }),

    // Unsave news
    statusUnSaveNews: builder.mutation({
      query: ({ id, userId, status }) => ({
        url: `/admin/subcategories/statusUnSave/${id}`,
        method: 'PUT',
        body: { userId, status },
        headers: { 'Content-Type': 'application/json' },
      }),
    }),

    // Like news
    likeNews: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/admin/subcategories/likeNews/${id}`,
        method: 'PUT',
        body: { userId },
        headers: { 'Content-Type': 'application/json' },
      }),
    }),

    // Unlike news
    unlikeNews: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/admin/subcategories/UnlikeNew/${id}`,
        method: 'PUT',
        body: { userId },
        headers: { 'Content-Type': 'application/json' },
      }),
    }),

    // ✅ View news
    viewNews: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/admin/subcategories/ViewNews/${id}`,
        method: 'PUT',
        body: { userId },
        headers: { 'Content-Type': 'application/json' },
      }),
    }),
  }),
});

export const {
  useGetAllCategoriesQuery,
  useGetAllSaveNewsQuery,
  useStatusSaveNewsMutation,
  useStatusUnSaveNewsMutation,
  useLikeNewsMutation,
  useUnlikeNewsMutation,
  useViewNewsMutation, 
} = saveNewApi;
