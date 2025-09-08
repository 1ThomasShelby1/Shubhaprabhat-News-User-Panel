import React from 'react';
import { Link } from 'react-router-dom';

const ReporterCallToAction = () => {
  return (
    <div className="flex justify-center items-center py-10 px-4 sm:px-6 md:px-10 bg-white font-Marathi -mt-4 ">
      <div className="bg-gray-100 w-full max-w-4xl p-6 sm:p-8 rounded-md text-center shadow-lg">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-red-600 mb-4">
          Are You a Reporter or Content Creator?
        </h2>
        <p className="text-gray-700 text-sm sm:text-base md:text-lg leading-relaxed mb-6">
          Want to publish your articles, opinions, or local news stories in <strong>ShubhPrabhat</strong>?
          <br className="hidden sm:block" />
          We welcome independent journalists and passionate storytellers to contribute.
          <br className="hidden sm:block" />
          Register now and reach thousands of Marathi readers!
        </p>
        <Link to="https://shubh-prabhat.vercel.app/">
        <button className="px-5 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base text-white rounded-md bg-gradient-to-r from-[#0B0F3B] to-[#E30613] hover:opacity-90 transition">
          Register Now
        </button>
        </Link>
      </div>
    </div>
  );
};

export default ReporterCallToAction;
