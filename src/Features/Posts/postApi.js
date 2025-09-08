import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const AuthApis = createApi({
  reducerPath: "AuthApis",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://shubh-prabhat-news-backend.onrender.com", 
  }),
  endpoints: (builder) => ({
    contactUs: builder.mutation({
      query: (post) => ({
        url: '/news/contactus/add',
        method: 'POST',
        body: post,
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      }),
    }),
    
    register: builder.mutation({
      query: (register) => ({
        url: '/user/auth/register',
        method: 'POST',
        body: register,
      }),
    }),

    login: builder.mutation({
      query: (login) => ({
        url: '/user/auth/login',
        method: 'POST',
        body: login,
      }),
    }),

    verify: builder.mutation({
      query: (verify) => ({
        url: '/user/auth/verify-otp',
        method: 'POST',
        body: verify,
      }),
    }),
  }),
});

export const {
  useContactUsMutation,
  useRegisterMutation,
  useVerifyMutation,
  useLoginMutation,
} = AuthApis;