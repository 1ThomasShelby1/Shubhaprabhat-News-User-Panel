import React, { useEffect, useState } from "react";
import { MdArrowBack, MdArrowForward } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { useGetAllMainHeadlinesProductsQuery } from "../../Features/Categories/categoryApi";

const BreakingNews = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetAllMainHeadlinesProductsQuery();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  const breakingData =
    data?.mainHeadlines?.flatMap((item) => item.products) || [];

  // Auto-play effect
  useEffect(() => {
    if (!breakingData.length) return;
    const interval = setInterval(() => {
      handleNext();
    }, 4000);
    return () => clearInterval(interval);
  }, [breakingData]);

  const handleNext = () => {
    setFade(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % breakingData.length);
      setFade(true);
    }, 300);
  };

  const splitIntoLines = (text, lineLength = 30) => {
    if (!text) return [];
    const lines = [];
    for (let i = 0; i < text.length; i += lineLength) {
      lines.push(text.slice(i, i + lineLength));
    }
    return lines;
  };

  const handlePrev = () => {
    setFade(false);
    setTimeout(() => {
      setCurrentIndex(
        (prev) => (prev - 1 + breakingData.length) % breakingData.length
      );
      setFade(true);
    }, 300);
  };

  if (isLoading) {
    return <div className="text-center text-white py-20">Loading breaking news...</div>;
  }

  if (error || !breakingData.length) {
    return <div className="text-center text-red-500 py-20">No Breaking News are available for Now.</div>;
  }

  const currentSlide = breakingData[currentIndex];

  return (
    <div className="relative h-screen font-marathi overflow-hidden id=content-area">
      {/* Background Image */}
      <img
        src="./../137172-fcsygzyjaw-1582609369 (2).png"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover z-10"
      />

      {/* Overlay Content */}
      <div className={`absolute inset-0 z-10 grid grid-cols-1 lg:grid-cols-2 items-center px-6 lg:px-20 transition-opacity duration-700 ${fade ? "opacity-100" : "opacity-0"}`}>

        {/* Text Section */}
        <div className="text-white space-y-6 lg:space-y-4 text-center lg:text-left -mx-6 ">
          <div
            onClick={() =>
              navigate(`/home/reader/${currentSlide._id}`, {
                state: { newsData: currentSlide },
              })
            }
            className="cursor-pointer"
          >
            <h1 className="text-3xl lg:text-7xl font-semibold leading-tight max-w-xl">
              {splitIntoLines(currentSlide.MainHeadline, 30).map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </h1>
          </div>

          <div
            onClick={() =>
              navigate(`/home/reader/${currentSlide._id}`, {
                state: { newsData: currentSlide },
              })
            }
            className="cursor-pointer"
          >
            <p className="text-md lg:text-2xl font-medium max-w-md">
              {splitIntoLines(currentSlide.Subheadline, 30).map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Image + Button Section */}
        <div className="flex flex-col items-center lg:items-end gap-4 -mx-8">
          <img
            src={currentSlide.image}
            alt="Breaking News"
            className="h-64 w-64 md:h-96 md:w-96 object-contain bg-white rounded-xl shadow-lg -mt-48 md:mt-0 cursor-pointer"
            onClick={() =>
              navigate(`/home/reader/${currentSlide._id}`, {
                state: { newsData: currentSlide },
              })
            }
          />

          <button
            onClick={() =>
              navigate(`/home/reader/${currentSlide._id}`, {
                state: { newsData: currentSlide },
              })
            }
            className="bg-white text-red-600 py-4 px-9 sm:px-12 
             sm:mr-28 mr-32 mx-auto sm:mx-0 
             underline rounded-3xl text-lg sm:text-xs
             hover:bg-gray-100 transition 
             block sm:inline  md:mt-0"
          >
            Read News
          </button>
        </div>
      </div>

      {/* Arrows */}
      <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex gap-4 sm:gap-6 z-20">
        <button
          onClick={handlePrev}
          className="bg-white bg-opacity-20 text-white p-3 sm:p-4 rounded-full border border-red-400"
        >
          <MdArrowBack size={24} className="sm:size-30" />
        </button>
        <button
          onClick={handleNext}
          className="bg-white bg-opacity-20 text-white p-3 sm:p-4 rounded-full border border-red-400"
        >
          <MdArrowForward size={24} className="sm:size-30" />
        </button>
      </div>
    </div>
  );
};

export default BreakingNews;
