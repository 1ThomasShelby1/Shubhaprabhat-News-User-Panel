import React, { useState, useRef, useEffect, useMemo } from "react";
import { VscEye } from "react-icons/vsc";
import { CiShare2, CiBookmark } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import {
  useGetSubcategoryByIdQuery,
  useGetAllSubcategoriesQuery,
  useGetAllLatestNewsProductsQuery,
  useGetSubcategoriesByCategoryIdQuery,
} from "../../Features/Categories/categoryApi";
import { useStatusSaveNewsMutation, useStatusUnSaveNewsMutation, useLikeNewsMutation, useUnlikeNewsMutation, useViewNewsMutation } from "../../Features/Categories/apiSlice";
import { useSelector } from "react-redux";
import { FaXTwitter } from "react-icons/fa6";


const FavSubjectNews = ({ subcategoryId, title }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const userId = useSelector((state) => state.auth?.user?._id);
  const [statusSaveNews] = useStatusSaveNewsMutation();
  const [statusunSaveNews] = useStatusUnSaveNewsMutation();
  const [allSubsByCategory, setAllSubsByCategory] = useState({});
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState(null);
  const [activeShareIndex, setActiveShareIndex] = useState(null);
  const [savedItems, setSavedItems] = useState(new Set());
  const shareRef = useRef();
  const [likeNews] = useLikeNewsMutation();
  const { user } = useSelector((state) => state.auth);
  const [isLiked, setIsLiked] = useState(false);
  const [unlikeNews] = useUnlikeNewsMutation();
  const [viewNews] = useViewNewsMutation();
  const dropdownRef = useRef(null);
  const [pauseMarquee, setPauseMarquee] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [viewedItems, setViewedItems] = useState({});


  const speed = 1.2;

  const marqueeRef = useRef(null);
  // Fetch data by original subcategoryId prop
  const {
    data: subcategoryDataById,
    isLoading,
    error,
    refetch,
  } = useGetSubcategoryByIdQuery(subcategoryId, {
    skip: !subcategoryId,
  });

  // Set selectedCategoryId and selectedSubcategoryId from fetched subcategory
  useEffect(() => {
    if (subcategoryDataById?.subcategory?._id) {
      setSelectedSubcategoryId(subcategoryDataById.subcategory._id);
    }
    if (subcategoryDataById?.subcategory?.category?._id) {
      setSelectedCategoryId(subcategoryDataById.subcategory.category._id);
    }
  }, [subcategoryDataById]);

  // Other API hooks
  const { data: latestNewsData, isLoading: latestLoading, error: latestError } =
    useGetAllLatestNewsProductsQuery();

  const {
    data: subcategoryByCategory,
    isLoading: subcategoryLoading,
  } = useGetSubcategoriesByCategoryIdQuery(selectedCategoryId, {
    skip: !selectedCategoryId,
  });



  const { data: subcategoryData } = useGetAllSubcategoriesQuery();
  useEffect(() => {
    if (!selectedCategoryId && subcategoryData?.subcategories?.length > 0) {
      const firstSub = subcategoryData.subcategories.find((sub) => sub.category?._id);
      if (firstSub) {
        setSelectedCategoryId(firstSub.category._id);
        setSelectedSubcategoryId(firstSub._id);
      }
    }
  }, [subcategoryData, selectedCategoryId]);

  const approvedProducts = useMemo(() => {
    if (!subcategoryData?.subcategories) return [];
    return subcategoryData.subcategories
      .flatMap((sub) => sub.products || [])
      .filter((product) => product.status === "approved");
  }, [subcategoryData]);

  // Add in your component
  const marqueeParentRef = useRef(null);

  // Scroll Effect
  useEffect(() => {
    if (!marqueeRef.current || !marqueeParentRef.current || pauseMarquee) return;

    let animationId;

    const animate = () => {
      if (!marqueeRef.current) return;

      setTranslateX((prev) => {
        const totalWidth = marqueeRef.current.scrollWidth;
        const newX = (prev + 1) % totalWidth;

        // Highlight logic
        const children = marqueeRef.current.children;
        const parentBox = marqueeParentRef.current.getBoundingClientRect();

        for (let i = 0; i < children.length; i++) {
          const itemBox = children[i].getBoundingClientRect();
          const itemLeft = itemBox.left;
          const itemRight = itemBox.right;

          const parentCenter = parentBox.left + parentBox.width / 2;

          if (itemLeft < parentCenter && itemRight > parentCenter) {
            if (highlightedIndex !== i) {
              setHighlightedIndex(i);
            }
            break;
          }
        }

        return newX;
      });

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [pauseMarquee, highlightedIndex]);

  // Handle outside click for share popover
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setActiveShareIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSave = async (id) => {
    if (!userId) {
      alert("Please login to save or unsave news.");
      return;
    }

    try {
      const isAlreadySaved = savedItems.has(id);

      if (isAlreadySaved) {
        await statusunSaveNews({ id, userId, status: "unsave" }).unwrap();
        setSavedItems((prev) => {
          const updated = new Set(prev);
          updated.delete(id);
          return updated;
        });
        alert("News unsaved successfully!");
      } else {
        await statusSaveNews({ id, userId, status: "save" }).unwrap();
        setSavedItems((prev) => new Set(prev).add(id));
        alert("News saved successfully!");
      }
    } catch (err) {
      console.error("Error toggling save/unsave:", err);
      alert("Failed to perform action.");
    }
  };


  const handleLikeNews = async (newsId) => {
    try {
      const userId = user?._id;
      if (!userId || !newsId) return;

      await likeNews({ id: newsId, userId }).unwrap();

      // ✅ Ensure it's stored as a string to match localStorage behavior
      setLikedItems((prev) => {
        const updated = new Set(prev);
        updated.add(String(newsId));
        return updated;
      });
      refetch();
    } catch (error) {
      console.error("Error liking news:", error);
    }
  };

  const handleUnlike = async (newsId) => {
    try {
      const userId = user?._id;
      if (!userId || !newsId) return;

      await unlikeNews({ id: newsId, userId }).unwrap();
      setLikedItems((prev) => {
        const updated = new Set(prev);
        updated.delete(newsId);
        return updated;
      });
      refetch();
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

  const toggleOptions = (index) => {
    setActiveShareIndex((prev) => (prev === index ? null : index));
  };

  if (isLoading) {
    return <div className="text-center py-10 text-gray-500">Loading...</div>;
  }

  if (error || !subcategoryDataById?.subcategory?.products) {
    return <div className="text-center py-10 text-red-500"></div>;
  }

  const approvedNews = subcategoryDataById.subcategory.products.filter(
    (item) => item.status === "approved"
  );

  const filteredRestNews =
    subcategoryByCategory?.product?.subcategories?.find(
      (sub) => sub._id === selectedSubcategoryId
    )?.products || [];

  const restNewsToShow = filteredRestNews.length > 0
    ? filteredRestNews
    : subcategoryDataById?.subcategory?.products || [];

  const filteredLatestNews =
    subcategoryDataById?.subcategory?.products?.filter(
      (item) => item.status === "approved"
    ) || [];

  return (
    <div className="font-marathi mt-4 overflow-x-hidden">
      {/* Bottom Section: Approved News Grid */}
      <div className="px-4 sm:px-16 pb-16 ">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-8 ">
          {approvedNews.map((item, index) => {
         const shareUrl = `https://shubprabhat-userside.onrender.com/#/home/reader/${item._id}`;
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
                    {new Date(item.date).toLocaleDateString("en-IN", {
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
                      className="bg-blue-950 p-2 rounded-full text-white "
                      title={savedItems.has(item._id) ? "Unsave News" : "Save News"}
                    >
                      <img
                        src={savedItems.has(item._id) ? "/Save.svg" : "/Group 37189.svg"}
                        alt="Save News"
                        className="w-5 h-5"
                      />
                    </button>

                    <button
                      onClick={() => toggleOptions(index)}
                      className="bg-blue-950 p-2 rounded-full text-white  w-8 h-8"
                    >
                      <CiShare2 size={16} />
                    </button>
                    {activeShareIndex === index && (
                      <div
                        ref={shareRef}
                        className="absolute top-10 right-0 z-50 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48"
                      >
                        {/* Social Share Icons */}
                         <a href={`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" alt="wa" className="w-8 h-8 rounded-full" />
                        </a>
                        <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/2111/2111646.png" alt="telegram" className="w-8 h-8 rounded-full" />
                        </a>
                        <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">
                        <FaXTwitter className="w-8 h-8 text-black" />
                        </a>
                        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer">
                          <img src="https://cdn-icons-png.flaticon.com/512/124/124010.png" alt="fb" className="w-8 h-8 rounded-full" />
                        </a>
                        
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="p-4 max-w-4xl mx-auto font-tiro text-left w-full cursor-pointer"
                  onClick={() =>
                    navigate(`/home/reader/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                >
                  {/* MainHeadline */}
                  <div
                    className="text-2xl font-bold mb-4 break-words text-left"
                    dangerouslySetInnerHTML={{
                      __html: item.MainHeadline,
                    }}
                  />

                  {/* Subheadline */}
                  <div
                    className="text-lg font-medium text-gray-700 mb-4 break-words text-left"
                    dangerouslySetInnerHTML={{
                      __html: item.Subheadline,
                    }}
                  />
                </div>

                <button
                  className="bg-red-500 text-white underline text-sm md:text-lg p-2 rounded-full"
                  onClick={async () => {
                    try {
                      await viewNews({ id: item._id, userId: user._id }).unwrap();

                      // Optimistically update local view count
                      setViewedItems((prev) => ({
                        ...prev,
                        [item._id]: (prev[item._id] || item.ViewBy?.length || 0) + 1,
                      }));

                      navigate(`/home/reader/${item._id}`, {
                        state: { newsData: item },
                      });
                    } catch (error) {
                      console.error("Failed to increase view count:", error);
                    }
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
    </div>
  );
};

export default FavSubjectNews;