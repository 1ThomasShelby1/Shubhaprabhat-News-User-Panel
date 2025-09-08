import React, { useState, useEffect, useRef } from "react";
import { VscEye } from "react-icons/vsc";
import { CiShare2 } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import {
  useGetAllSaveNewsQuery,
  useStatusSaveNewsMutation,
  useStatusUnSaveNewsMutation,
  useLikeNewsMutation,
  useUnlikeNewsMutation,
  useViewNewsMutation,
} from "../Features/Categories/apiSlice";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

const SavedNews = ({ hideBookmarkAndEye = false }) => {
  const navigate = useNavigate();
  const shareRef = useRef();
  const userId = useSelector((state) => state.auth?.user?._id);

  const { data, isLoading, error } = useGetAllSaveNewsQuery(userId, { skip: !userId });
console.log(data);

  const [statusUnSaveNews] = useStatusUnSaveNewsMutation();
  const [statusSaveNews] = useStatusSaveNewsMutation();
  const [likeNews] = useLikeNewsMutation();
  const [unlikeNews] = useUnlikeNewsMutation();
  const [viewNews] = useViewNewsMutation();

  const [savedNews, setSavedNews] = useState([]);
  const [activeShareIndex, setActiveShareIndex] = useState(null);
  const [likedItems, setLikedItems] = useState(() => new Set(JSON.parse(localStorage.getItem("likedItems") || "[]")));
  const [savedItems, setSavedItems] = useState(() => new Set(JSON.parse(localStorage.getItem("savedItems") || "[]")));
  const [loadingUnsaveId, setLoadingUnsaveId] = useState(null);
  const [likesMap, setLikesMap] = useState({});
  const [viewsMap, setViewsMap] = useState({});

  useEffect(() => {
    if (data?.savedProducts) {
      setSavedNews(data.savedProducts);

      // initialize likes and views maps
      const initialLikes = {};
      const initialViews = {};
      data.savedProducts.forEach((item) => {
        initialLikes[item._id] = item.LikeBy?.length || 0;
        initialViews[item._id] = item.ViewBy?.length || 0;
      });

      setLikesMap(initialLikes);
      setViewsMap(initialViews);
    }
  }, [data]);


  useEffect(() => {
    if (data?.savedProducts) {
      setSavedNews(data.savedProducts);
    }
  }, [data]);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    localStorage.setItem("likedItems", JSON.stringify([...likedItems]));
  }, [likedItems]);

  useEffect(() => {
    localStorage.setItem("savedItems", JSON.stringify([...savedItems]));
  }, [savedItems]);

  const handleClickOutside = (e) => {
    if (shareRef.current && !shareRef.current.contains(e.target)) {
      setActiveShareIndex(null);
    }
  };

  const toggleOptions = (index) => {
    setActiveShareIndex((prev) => (prev === index ? null : index));
  };

  const handleSave = async (id) => {
    if (!userId) return toast.error("Please login to save news.");
    try {
      toast.loading("Saving news...");
      await statusSaveNews({ id, userId }).unwrap();
      setSavedItems((prev) => new Set(prev).add(String(id)));
      toast.dismiss();
      toast.success("News saved successfully!");
    } catch (err) {
      toast.dismiss();
      console.error("Save error:", err);
      toast.error("Failed to save news.");
    }
  };

  const handleUnsave = async (id) => {
    if (!userId) return toast.error("Please login to unsave news.");
    try {
      setLoadingUnsaveId(id);
      toast.loading("Unsaving news...");
      await statusUnSaveNews({ id, userId }).unwrap();
      setSavedNews((prev) => prev.filter((item) => item._id !== id));
      setSavedItems((prev) => {
        const updated = new Set(prev);
        updated.delete(String(id));
        return updated;
      });
      toast.dismiss();
      toast.success("News unsaved successfully!");
    } catch (err) {
      toast.dismiss();
      console.error("Unsave error:", err);
      toast.error("Failed to unsave news.");
    } finally {
      setLoadingUnsaveId(null);
    }
  };

  const handleLikeNews = async (newsId) => {
    if (!userId || !newsId) return;
    try {
      await likeNews({ id: newsId, userId }).unwrap();
      setLikedItems((prev) => new Set(prev).add(String(newsId)));
      setLikesMap((prev) => ({
        ...prev,
        [newsId]: (prev[newsId] || 0) + 1,
      }));
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  const handleUnlike = async (newsId) => {
    if (!userId || !newsId) return;
    try {
      await unlikeNews({ id: newsId, userId }).unwrap();
      setLikedItems((prev) => {
        const updated = new Set(prev);
        updated.delete(String(newsId));
        return updated;
      });
      setLikesMap((prev) => ({
        ...prev,
        [newsId]: Math.max((prev[newsId] || 1) - 1, 0),
      }));
    } catch (err) {
      console.error("Unlike failed:", err);
    }
  };

  useEffect(() => {
    const updateViews = async () => {
      if (!userId || !data?.savedProducts) return;

      for (const item of data.savedProducts) {
        try {
          await viewNews({ id: item._id, userId }).unwrap();
          setViewsMap((prev) => ({
            ...prev,
            [item._id]: (prev[item._id] || 0) + 1,
          }));
        } catch (err) {
          console.error("Failed to update view for:", item._id, err);
        }
      }
    };

    updateViews();
  }, [data, userId]);


  if (isLoading) return <div className="text-center py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="text-center py-10 text-red-500">Failed to load news.</div>;

  return (
    <div className="font-marathi">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-12 py-10 px-10 md:px-16 lg:px-16 ">
        {savedNews.map((item, index) => {
          const shareUrl = `https://shubprabhat-userside.onrender.com/#/home/read/${item._id}`;
          const title = item.MainHeadline;

          return (
            <div key={item._id || index} className="rounded-xl overflow-hidden relative">
              <div
                className="cursor-pointer w-fit"
                onClick={() =>
                  navigate(`/home/read/${item._id}`, {
                    state: { newsData: item },
                  })
                }
              >
                <img
                  src={item.image}
                  alt="News"
                  className="w-96 h-64 object-contain"
                />
              </div>

              <div className="flex gap-2 ml-4 items-center py-2 ">
                <p className="text-gray-400">{new Date(item.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>

                {!hideBookmarkAndEye && (
                  <>
                    <div className="flex items-center gap-2 ml-8 md:ml-4 lg:ml-4 ">

                      <p className="flex justify-center items-center mr-1"><img src="/iconoir_eye.svg" className=" rounded-full" />{viewsMap[item._id] || 0}</p>

                    </div>
                    <div>
                      <img
                        src={likedItems.has(item._id) ? "/Hearticon.svg" : "/Group 37176.svg"}
                        alt="Like"
                        className="cursor-pointer w-10 h-10 md:w-8 md:h-8 lg:w-8 lg:h-8"
                        onClick={() =>
                          likedItems.has(item._id)
                            ? handleUnlike(item._id)
                            : handleLikeNews(item._id)
                        }
                      />
                    </div>
                    <p className="flex justify-center items-center ml-1 md:ml-0"> {likesMap[item._id] || 0}</p>

                  </>
                )}

                <div className="flex gap-3 items-center ml-1 md:ml-0">
                  <button
                    onClick={() => handleUnsave(item._id)}
                    className="bg-[#12294A] w-10 h-10 md:w-8 md:h-8 flex items-center justify-center rounded-full text-white"
                    disabled={loadingUnsaveId === item._id}
                  >
                    <img
                      src="/Save.svg"
                      alt="Unsave"
                      className={`w-5 h-5 ${loadingUnsaveId === item._id ? "opacity-50" : ""}`}
                    />
                  </button>

                  <div
                    className="bg-blue-950 p-2 rounded-full text-white cursor-pointer w-9 h-9  md:w-8 md:h-8"
                    onClick={() => toggleOptions(index)}
                  >
                    <CiShare2 size={16} />
                  </div>

                  {activeShareIndex === index && (
                    <div
                      ref={shareRef}
                      className="absolute bottom-64 left-12 translate-x-1/2  z-10 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48"
                    >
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

              <div className="py-2">
                <div
                  onClick={() =>
                    navigate(`/home/read/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                  className="cursor-pointer"
                >
                  <h3
                    className="text-lg mb-2 font-medium"
                    dangerouslySetInnerHTML={{ __html: item.MainHeadline }}
                  ></h3>

                  <p
                    className="text-gray-500 text-sm"
                    dangerouslySetInnerHTML={{
                      __html:
                        item.Description.length > 200
                          ? `${item.Description.slice(0, 200)}... more`
                          : item.Description,
                    }}
                  ></p>
                </div>
              </div>

              <button
                className="text-red-500 underline text-sm md:text-lg"
                onClick={() =>
                  navigate(`/home/read/${item._id}`, { state: { newsData: item } })
                }
              >
                Read News
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SavedNews;