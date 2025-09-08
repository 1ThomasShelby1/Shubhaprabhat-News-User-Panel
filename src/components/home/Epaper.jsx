import React from "react";
import { useGetPdfQuery } from "../../Features/Categories/categoryApi";
import { TfiControlBackward } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";

const EpaperPage = () => {
  const { data, isLoading, isError } = useGetPdfQuery();
const navigate = useNavigate();


  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="px-4 md:px-12 py-2">
        <button
         onClick={() => navigate('/home')}
  className="flex items-center gap-2 text-blue-700 hover:text-blue-900 transition-colors"
>
        <TfiControlBackward />
          <span className="text-md font-medium">Go Back</span>
        </button>
      </div>
      <h1 className="text-center text-2xl font-bold text-red-700 mb-6">
        📰 ई-पेपर
      </h1>

      {isLoading && <p className="text-center text-gray-500">Loading...</p>}
      {isError && <p className="text-center text-red-500">Failed to load PDFs.</p>}

      <div className="flex flex-wrap justify-center gap-8">
        {data?.data?.map((pdf) => (
          <div key={pdf._id} className="flex flex-col items-center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/337/337946.png"
              alt="PDF"
              className="w-24 h-24 cursor-pointer"
              onClick={() => window.open(pdf.image, "_blank")}
            />
            <p className="mt-2 font-medium text-lg">
              {new Date(pdf.createdAt).toLocaleDateString("en-GB")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EpaperPage;
