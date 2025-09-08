import React, { useState, useEffect, useRef, useMemo } from "react";
import { TbMathGreater } from "react-icons/tb";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  useGetAllLatestNewsProductsQuery,
  useGetAllSubcategoriesQuery,
  useGetSubcategoriesByCategoryIdQuery,
  useGetSubcategoryByIdQuery,
} from "../Features/Categories/categoryApi";
import { useStatusSaveNewsMutation, useStatusUnSaveNewsMutation, useLikeNewsMutation, useUnlikeNewsMutation, useViewNewsMutation } from "../Features/Categories/apiSlice";
import { CiBookmark, CiShare2 } from "react-icons/ci";
import Categories from "../components/home/Categories";
import MarqueeTicker from "../components/home/Marqueenew"
import { Link } from "react-router-dom";

const CategoriesPage = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showOptions, setShowOptions] = useState(null);
  const [activeShareIndex, setActiveShareIndex] = useState(null);
  const [unlikeNews] = useUnlikeNewsMutation();
  const [viewNews] = useViewNewsMutation();
  const [likeNews] = useLikeNewsMutation();

  const navigate = useNavigate();
  const location = useLocation();
  const shareRef = useRef();
  const trendingRef = useRef(null);

  const userId = useSelector((state) => state.auth?.user?._id);
  const [statusSaveNews] = useStatusSaveNewsMutation();
  const [statusunSaveNews] = useStatusUnSaveNewsMutation();
  const [savedItems, setSavedItems] = useState(new Set());
  const [viewedItems, setViewedItems] = useState({});
  const [pauseAllMarquee, setPauseAllMarquee] = useState(false);

  // 🟡 Get subcategoryId if passed from navigation state
  const subcategoryIdFromState = location.state?.subcategoryId;

  // 🟡 Load subcategory details based on passed subcategoryId
  const {
    data: subcategoryFromState,
    isLoading: loadingFromState,
  } = useGetSubcategoryByIdQuery(subcategoryIdFromState, {
    skip: !subcategoryIdFromState,
  });

  // 🟢 Update selectedCategoryId & selectedSubcategoryId on state change
  useEffect(() => {
    if (subcategoryFromState?.subcategory?._id) {
      setSelectedSubcategoryId(subcategoryFromState.subcategory._id);
    }
    if (subcategoryFromState?.subcategory?.category?._id) {
      setSelectedCategoryId(subcategoryFromState.subcategory.category._id);
    }
  }, [subcategoryFromState]);

  // 🔵 Fetching data
  const {
    data: latestNewsData,
    isLoading: latestLoading,
    error: latestError,
  } = useGetAllLatestNewsProductsQuery();

  const { data: subcategoryData } = useGetAllSubcategoriesQuery();

  const {
    data: subcategoryByCategory,
    isLoading: subcategoryLoading,
  } = useGetSubcategoriesByCategoryIdQuery(selectedCategoryId, {
    skip: !selectedCategoryId,
  });

  useEffect(() => {
    if (
      !selectedCategoryId &&
      subcategoryData?.subcategories?.length > 0
    ) {
      const firstSubcategory = subcategoryData.subcategories[0];
      setSelectedCategoryId(firstSubcategory.category?._id || null);
      setSelectedSubcategoryId(firstSubcategory._id || null);
    }
  }, [subcategoryData, selectedCategoryId]);

  const {
    data: subcategoryDetails,
    isLoading: detailsLoading,
    refetch: refetchSubcategory,
  } = useGetSubcategoryByIdQuery(selectedSubcategoryId, {
    skip: !selectedSubcategoryId,
  });


  const approvedProducts = useMemo(() => {
    if (!subcategoryData?.subcategories) return [];
    return subcategoryData.subcategories
      .flatMap((sub) => sub.products || [])
      .filter((product) => product.status === "approved");
  }, [subcategoryData]);

  // 🔵 News data filtering
  const trendingNewsData =
    latestNewsData?.latestNews?.flatMap((item) => item.products) || [];
  const restNews = trendingNewsData.slice(1);

  const approvedNews =
    subcategoryDetails?.subcategory?.products?.filter(
      (item) => item.status === "approved"
    ) || [];

  const filteredRestNews =
    subcategoryByCategory?.product?.subcategories?.find(
      (sub) => sub._id === selectedSubcategoryId
    )?.products || [];

  const filteredLatestNews =
    latestNewsData?.latestNews?.flatMap((item) => item.products) || [];

  const handleLikeNews = async (newsId) => {
    try {
      if (!userId || !newsId) return;

      await likeNews({ id: newsId, userId }).unwrap();


      setLikedItems((prev) => {
        const updated = new Set(prev);
        updated.add(String(newsId));
        return updated;
      });
    } catch (error) {
      console.error("Error liking news:", error);
    }
  };


  const handleUnlike = async (newsId) => {
    try {

      if (!userId || !newsId) return;

      await unlikeNews({ id: newsId, userId }).unwrap();
      setLikedItems((prev) => {
        const updated = new Set(prev);
        updated.delete(newsId);
        return updated;
      });
    } catch (error) {
      console.error("Error unliking news:", error);
    }
  };

  const [likedItems, setLikedItems] = useState(() => {
    const stored = localStorage.getItem("likedItems");
    try {
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch (e) {
      console.error("Failed to parse likedItems:", e);
      return new Set();
    }
  });

  useEffect(() => {
    localStorage.setItem("likedItems", JSON.stringify([...likedItems]));
  }, [likedItems]);

  // 🟡 Save functionality
  const handleSave = async (id) => {
    if (!userId) {
      alert("Please login to save or unsave news.");
      return;
    }

    const isAlreadySaved = savedItems.has(id);

    try {
      if (isAlreadySaved) {
        await statusunSaveNews({ id, userId, status: "unsave" }).unwrap();
        setSavedItems((prev) => {
          const updated = new Set(prev);
          updated.delete(id);
          return updated;
        });
      } else {
        await statusSaveNews({ id, userId, status: "save" }).unwrap();
        setSavedItems((prev) => new Set(prev).add(id));
      }
    } catch (err) {
      console.error("Error toggling save/unsave:", err);
    }
  };

  // 🔵 Share options toggle
  const toggleOptions = (index) => {
    setActiveShareIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setActiveShareIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  return (
    <div className="font-marathi overflow-x-hidden">
      {/* Categories Component */}
      <Categories
        onSelectCategory={(categoryId) => {
          setSelectedCategoryId(categoryId);
          setSelectedSubcategoryId(null); // Reset subcategory
        }}
        autoSelectFirst={false}
      />


      {/* Subcategories */}
      {/* Subcategories Header */}
      <div className="bg-blue-950 text-white flex justify-between items-center lg:py-5 lg:px-16 p-4">
        <h2 className="text-xl lg:text-3xl font-medium">Select Your Favorite Subject</h2>
        <div className="flex items-center gap-1 text-sm sm:text-base">
          <span className="mr-2">Scroll Horizontal</span>
          <TbMathGreater />
          <TbMathGreater />
          <TbMathGreater />
        </div>
      </div>

      {/* Subcategories Scrollable Tabs */}
      <div className="flex overflow-x-auto bg-[#223754] scrollbar-hide">
        {subcategoryByCategory?.product?.subcategories?.map((subcategory) => (
          <div
            key={subcategory._id}
            onClick={() => setSelectedSubcategoryId(subcategory._id)}
            className={`text-white px-8 py-3 cursor-pointer whitespace-nowrap transition-all text-xl font-medium ${selectedSubcategoryId === subcategory._id
              ? "bg-red-600"
              : "hover:bg-red-600"
              }`}
          >
            {subcategory.name}
          </div>
        ))}
      </div>

      {/* Top Section: Rest News + Latest News */}
      <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-16 py-10">

        {/* LEFT: Rest News List */}
        <div className="lg:w-full w-full flex flex-col gap-6 overflow-y-scroll scrollbar-hide max-h-[600px] pr-4">
          {filteredRestNews.map((item, index) => (
            <div key={item._id || index} className="flex items-start gap-4">
              <div
                onClick={() =>
                  navigate(`/home/reader/${item._id}`, {
                    state: { newsData: item },
                  })
                }
                className="cursor-pointer"
              >
                <img
                  src={item.image || "./fallback.png"}
                  alt={`Trending ${index}`}
                  className="rounded-lg object-cover w-24 h-24 md:w-32 md:h-32 "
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
                  onClick={() =>
                    navigate(`/home/reader/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                  className="cursor-pointer"
                >
                  <p
                    className="text-lg md:text-2xl text-gray-800"
                    dangerouslySetInnerHTML={{
                      __html:
                        item.MainHeadline?.length > 20
                          ? item.MainHeadline.slice(0, 20) + "..."
                          : item.MainHeadline || "",
                    }}
                  ></p>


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

        {/* RIGHT: Latest News */}
        <div className="lg:w-3/4  w-full">
          <div className="bg-[#12294A] p-3 text-red-600 font-semibold rounded-t-xl">
            Latest News
          </div>

          {/* Marquee */}
          <MarqueeTicker approvedProducts={approvedProducts} />

          <div className="space-y-4   overflow-y-scroll h-64 md:h-96  scrollbar-hide">
            {latestLoading && <p className="text-white py-2">Loading latest news...</p>}
            {latestError && (
              <p className="text-red-200 py-2">Failed to load latest news.</p>
            )}

            {!latestLoading && !latestError && latestNewsData?.latestNews && (
              <div className="space-y-2">
                {latestNewsData.latestNews
                  .flatMap((news) => news.products || [])
                  .filter((product) => product.status === "LatestNews")
                  .map((item, index) => (
                    <div
                      key={item._id}
                      className={`flex justify-between items-center p-2 ${index % 2 === 0 ? "bg-white" : "bg-gray-100"}`}
                    >
                      {/* Image and Headline in a row */}
                      <div className="flex items-center gap-2 max-w-[70%]">
                        <div
                          className="cursor-pointer"
                          onClick={async () => {
                            if (userId) {
                              try {
                                await viewNews({ id: item._id, userId });
                                await refetchSubcategory();
                                if (item._id === newsItem._id) {
                                  setViewCount((prev) => prev + 1);
                                }
                                console.log("View count updated for:", item._id);
                              } catch (error) {
                                console.error("Failed to update view count", error);
                              }
                            }
                            navigate(`/home/reader/${item._id}`, {
                              state: { newsData: item },
                            });
                          }}
                        >
                          <img
                            src={item.image}
                            alt="news"
                            className="w-8 h-8 object-cover rounded-md"
                          />
                        </div>

                        <div
                          className="cursor-pointer hover:underline"
                          onClick={async () => {
                            if (userId) {
                              try {
                                await viewNews({ id: item._id, userId });
                                if (item._id === newsItem._id) {
                                  setViewCount((prev) => prev + 1);
                                }
                                console.log("View count updated for:", item._id);
                              } catch (error) {
                                console.error("Failed to update view count", error);
                              }
                            }
                            navigate(`/home/reader/${item._id}`, {
                              state: { newsData: item },
                            });
                          }}
                        >
                          <p
                            className="text-md md:text-md text-gray-800"
                            dangerouslySetInnerHTML={{
                              __html:
                                item.MainHeadline?.length > 20
                                  ? item.MainHeadline.slice(0, 20) + "..."
                                  : item.MainHeadline || "",
                            }}
                          ></p>
                        </div>

                      </div>

                      {/* Read News Button with vertical animation */}
                      <div
                        onMouseEnter={() => setPauseAllMarquee(true)}
                        onMouseLeave={() => setPauseAllMarquee(false)}
                        className="overflow-hidden h-8 w-fit relative"
                      >
                        <button
                          className={`text-red-500 underline text-sm md:text-lg ${pauseAllMarquee ? "" : "animate-marquee-vertical"
                            }`}
                          onClick={async () => {
                            if (userId) {
                              try {
                                await viewNews({ id: item._id, userId });
                                if (item._id === newsItem._id) {
                                  setViewCount((prev) => prev + 1);
                                }
                              } catch (error) {
                                console.error("Failed to update view count", error);
                              }
                            }
                            navigate(`/home/reader/${item._id}`, {
                              state: { newsData: item },
                            });
                          }}
                        >
                          Read News
                        </button>
                      </div>
                    </div>

                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Bottom Section: Approved News Grid */}
      <div className="px-4 sm:px-16 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {filteredRestNews.map((item, index) => {
            const shareUrl = `https://yournews.vercel.app/home/read/${item._id}`;
            const title = item.MainHeadline;

            return (
              <div key={item._id || index} className="bg-white rounded-xl shadow p-4 flex flex-col justify-between">
                <div
                  onClick={() =>
                    navigate(`/home/reader/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                  className="cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={`News ${index}`}
                    className="w-full h-48 object-contain rounded-lg"
                  />
                </div>
                <div className="flex justify-between items-center mt-3 text-sm text-gray-400">
                  <span>
                    {new Date(item.date).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <div className="flex items-center gap-2 relative">
                    <p className="flex justify-center items-center">
                      <img src="/iconoir_eye.svg" alt="views" className="w-5 h-5 mr-1" />
                      {(viewedItems[item._id] ?? item.ViewBy?.length) || 0}
                    </p>
                    <div key={item._id}>
                      <img
                        src={likedItems.has(String(item._id)) ? "/Hearticon.svg" : "/Group 37176.svg"}
                        alt="Like News"
                        className="cursor-pointer w-8 h-8"
                        onClick={() =>
                          likedItems.has(String(item._id))
                            ? handleUnlike(item._id)
                            : handleLikeNews(item._id)
                        }
                      />
                    </div>

                    <button
                      onClick={() => handleSave(item._id)}
                      className="w-8 h-8  md:w-8 md:h-6 lg:w-8 lg:h-8 rounded-full flex items-center justify-center bg-blue-950"
                      title={savedItems.has(item._id) ? "Unsave News" : "Save News"}
                    >
                      <img
                        src={savedItems.has(item._id) ? "/Save.svg" : "/Group 37189.svg"}
                        alt="Save News"
                        className="w-7 h-7 object-contain"
                      />
                    </button>

                    <button
                      onClick={() => toggleOptions(index)}
                      className="bg-blue-950 p-2 rounded-full text-white w-8 h-8  md:w-6 md:h-6  lg:w-8 lg:h-8"
                    >
                      <CiShare2 size={16} />
                    </button>
                    
                    {activeShareIndex === index && (
                      <div
                        ref={shareRef}
                        className="absolute top-10 right-0 z-50 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48"
                      >
                        {/* Social Share Icons */}
                        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/124/124010.png" alt="fb" className="w-8 h-8 rounded-full" />
                        </a>
                        <a href={`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" alt="wa" className="w-8 h-8 rounded-full" />
                        </a>
                        <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/733/733579.png" alt="tw" className="w-8 h-8 rounded-full" />
                        </a>
                        <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/2111/2111646.png" alt="telegram" className="w-8 h-8 rounded-full" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                <Link
                  to={`/home/reader/${item._id}`}
                  state={{ newsData: item }}
                  className="block"
                >
                  <h3
                    className="text-lg font-semibold mt-2 truncate max-w-4xl whitespace-nowrap overflow-hidden"
                    dangerouslySetInnerHTML={{
                      __html: item.MainHeadline || "",
                    }}
                  ></h3>

                  <p
                    className="text-sm text-gray-500 mb-3 truncate max-w-4xl whitespace-nowrap overflow-hidden"
                    dangerouslySetInnerHTML={{
                      __html: item.Subheadline || "",
                    }}
                  ></p>
                </Link>

                <button
                  className="bg-red-600 text-white py-1 px-6 rounded-3xl mt-auto"
                  onClick={async () => {
                    if (userId) {
                      try {
                        await viewNews({ id: item._id, userId });
                        setViewedItems((prev) => ({
                          ...prev,
                          [item._id]: (prev[item._id] || item.ViewBy?.length || 0) + 1,
                        }));
                        console.log("✅ View updated for:", item._id);
                      } catch (error) {
                        console.error("❌ Failed to update view count", error);
                      }
                    }

                    navigate(`/home/reader/${item._id}`, {
                      state: {
                        newsData: item,
                        fromCategory: selectedCategoryId, // Pass current category to preserve context
                      },
                    });
                  }}
                >
                  Read News
                </button>

              </div>
            );
          })}
        </div>

        {approvedNews.length === 0 && (
          <p className="text-center text-gray-500 mt-6">
            No approved news found.
          </p>
        )}
      </div>
      {/* FavSubjectNews Component (if needed) */}
      {/* <FavSubjectNews subcategoryId={selectedSubcategoryId} /> */}
    </div>
  );
};

export default CategoriesPage;
