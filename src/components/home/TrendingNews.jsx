import React from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useGetAllLatestNewsProductsQuery } from "../../Features/Categories/categoryApi";

const TrendingNews = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetAllLatestNewsProductsQuery();

  const trendingNewsData = data?.latestNews?.flatMap(item => item.products) || [];

  if (isLoading) {
    return <div className="text-center py-10">Loading trending news...</div>;
  }

  if (error || !trendingNewsData.length) {
    return <div className="text-center text-red-500 py-10">Failed to load trending news.</div>;
  }

  const mainHighlight = trendingNewsData[0];
  const restNews = trendingNewsData.slice(1);

  return (
    <div className="font-marathi overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12 px-4 md:px-14 py-8 bg-gray-200">
        <h3 className="text-3xl md:text-4xl whitespace-nowrap text-gray-800">
          Trending News
        </h3>
        <div className="w-full md:flex-grow h-2 bg-red-600 rounded-full"></div>
        <Link to="/categories">
        <p className="cursor-pointer whitespace-nowrap text-xl md:text-2xl text-gray-600">
          View All
        </p>
        </Link>
      </div>

      {/* Main Section */}
      <div className="flex flex-col md:flex-row lg:py-24 px-4 md:px-16 py-10 gap-8 md:gap-12 h-[900px] md:h-[700px]">
        {/* Left Image with overlay */}
        <div className="relative w-full md:w-2/3">
         <div
      className="cursor-pointer"
      onClick={() =>
        navigate(`/home/reader/${mainHighlight._id}`, {
          state: { newsData: mainHighlight },
        })
      }
    >
      <img
        src={mainHighlight?.image || "./../Rectangle 46.png"}
        className="w-full h-[540px] object-contain rounded-xl bg-black"
        alt="Trending Highlight"
      />
    </div>
 
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent rounded-xl"></div>

          {/* Bottom Text */}
           <div
      className="flex absolute bottom-4 left-4 right-4 text-white text-2xl md:text-4xl z-10 cursor-pointer"
      onClick={() =>
        navigate(`/home/reader/${mainHighlight._id}`, {
          state: { newsData: mainHighlight },
        })
      }
    >
      <p>
        {mainHighlight?.Subheadline ||
          "🏛️फडणवीस बोले - 'महापालिका निवडणुका महायुती अंतर्गत', स्थानिक रणनीतीवर भर"}
      </p>
    </div>
        </div>

        {/* Right News List */}
        <div className="md:w-3/4 h-[600px]  flex flex-col gap-6 overflow-y-scroll scrollbar-hide">
          {restNews.map((item, index) => (
            <div key={item._id || index} className="flex items-start gap-4">
             <div
      className="cursor-pointer"
      onClick={() =>
        navigate(`/home/reader/${item._id}`, {
          state: { newsData: item },
        })
      }
    >
      <img
        src={item.image || "./fallback.png"}
        alt={`Trending ${index}`}
        className="rounded-lg object-cover w-24 h-24 md:w-32 md:h-32"
      />
    </div>
              <div className="space-y-2 md:space-y-4">
                <p className="text-gray-500 text-base md:text-xl">
                  {new Date(item.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short", 
                    year: "numeric",
                  })}
                </p>
                <div
      className="cursor-pointer"
      onClick={() =>
        navigate(`/home/reader/${item._id}`, {
          state: { newsData: item },
        })
      }
    >
      <p
        className="text-lg md:text-2xl text-gray-800"
        dangerouslySetInnerHTML={{ __html: item.MainHeadline }}
      />
    </div>
                <button
                  className="text-red-500 underline text-sm md:text-lg"
                  onClick={() =>
                    navigate(`/home/reader/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                >
                  Read News
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrendingNews;
