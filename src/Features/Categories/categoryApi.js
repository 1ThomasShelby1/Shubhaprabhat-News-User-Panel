import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const categoryApi = createApi({
  reducerPath: 'categoryApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://shubh-prabhat-news-backend.onrender.com', 
  }),
  endpoints: (builder) => ({
    // 📁 Categories
    getAllCategories: builder.query({
      query: () => '/admin/categories/getall',
    }),

    // 📁 Subcategories
    getAllSubcategories: builder.query({
      query: () => '/admin/subcategories/getall',
    }),
    getSubcategoryById: builder.query({
      query: (id) => `/admin/subcategories/getSubcategoryById/${id}`,
    }),
    getPdf: builder.query({
      query: () => '/admin/pdf/get',
    }),
    getApprovedNews: builder.query({
      query: () => '/admin/subcategories/getallappovedNews',
    }),
    getAllMainHeadlinesProducts: builder.query({
      query: () => '/admin/subcategories/getAllMainHeadlinesProducts',
    }),
    getSingleHeadlineProductById: builder.query({
      query: (id) => `/admin/subcategories/getAllMainHeadlinesProducts/${id}`,
    }),
    getAllLatestNewsProducts: builder.query({
      query: () => '/admin/subcategories/getAllLatestNewsProducts',
    }),
    getSubcategoriesByCategoryId: builder.query({
      query: (categoryId) => `/admin/subcategories/service/${categoryId}`,
    }),
    
    likeNews: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/admin/subcategories/likeNews/${id}`,
        method: 'POST',
        body: { userId },
      }),
    }),

    statusUnSaveNews: builder.mutation({
      query: ({ id }) => ({
        url: `/admin/subcategories/statusUnSave/${id}`,
        method: 'PUT',
      }),
    }),

    // 🎯 Offer News
    getOfferNews: builder.query({
      query: () => '/admin/offer/approved',
    }),
    getOfferNewsById: builder.query({
      query: (id) => `/admin/offer/approved/${id}`,
    }),
  }),
});

export const {
  useGetAllCategoriesQuery,
  useGetAllSubcategoriesQuery,
  useGetApprovedNewsQuery,
  useGetOfferNewsQuery,
  useGetOfferNewsByIdQuery,
  useGetSubcategoryByIdQuery,
  useGetAllMainHeadlinesProductsQuery,
  useGetAllLatestNewsProductsQuery,
  useGetSingleHeadlineProductByIdQuery,
  useGetSubcategoriesByCategoryIdQuery,
  useGetPdfQuery,
  useStatusUnSaveNewsMutation,
  useLikeNewsMutation, 
} = categoryApi;
