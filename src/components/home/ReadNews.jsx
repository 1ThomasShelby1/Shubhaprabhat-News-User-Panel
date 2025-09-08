import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { CiShare2, CiBookmark } from "react-icons/ci";
import parse, { domToReact } from "html-react-parser";
import {
  useGetAllSubcategoriesQuery,
  useGetOfferNewsByIdQuery,
  useGetAllLatestNewsProductsQuery,
} from "../../Features/Categories/categoryApi";
import { useStatusSaveNewsMutation, useStatusUnSaveNewsMutation, useLikeNewsMutation, useUnlikeNewsMutation, useViewNewsMutation } from "../../Features/Categories/apiSlice";
import MarqueeTicker from "../home/Marqueenew"
import RenderRichContent from "./Link";
import { TfiControlBackward } from "react-icons/tfi";
import { FaXTwitter } from "react-icons/fa6";

const latestNews = [
  "9 of 10 BJP Councillors Break Away in Murbad",
  "Delhi Swelters at 46.3C Amid Heatwave",
  "IMD Forecasts Relief from Heatwave After June 14",
  "Viral Video: 100-A-Month Earner Spends 450 on Liquor",
];

const trendingNewsData = [
  {
    img: "./../Rectangle 47.png",
    headline: "FIR Filed Against 29 RMS Plants in Vasai",
  },
  {
    img: "./../Rectangle 48.png",
    headline: "Shocking Pune Accident: Women Hit by Speeding Truck",
  },
  {
    img: "./../Rectangle 49.png",
    headline: "Honey Village' Project to Launch in Maharashtra",
  },
];

const ReadNews = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { id } = useParams();
  console.log("News ID:", id);
  const navigate = useNavigate();
  const location = useLocation();
  const [likeNews] = useLikeNewsMutation();
  const [unlikeNews] = useUnlikeNewsMutation();
  const { user } = useSelector((state) => state.auth);
  const [isLiked, setIsLiked] = useState(false);
  const [statusSaveNews] = useStatusSaveNewsMutation();
  const [statusunSaveNews] = useStatusUnSaveNewsMutation();
  const [isSaved, setIsSaved] = useState(false);
  const userId = useSelector((state) => state.auth?.user?._id);
  const [activeShareIndex, setActiveShareIndex] = useState(null);
  const shareRef = useRef();
  const [viewNews] = useViewNewsMutation();
  const marqueeRef = useRef(null);
  const [pauseMarquee, setPauseMarquee] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [pauseAllMarquee, setPauseAllMarquee] = useState(false);


  const handleSave = async (id) => {
    const stringId = String(id);
    if (!userId) {
      alert("Please login to save or unsave news.");
      return;
    }
    try {
      const isAlreadySaved = savedItems.has(stringId);

      if (isAlreadySaved) {
        await statusunSaveNews({ id: stringId, userId, status: "unsave" }).unwrap();
        setSavedItems((prev) => {
          const updated = new Set(prev);
          updated.delete(stringId);
          return updated;
        });
        alert("News unsaved successfully!");
      } else {
        await statusSaveNews({ id: stringId, userId, status: "save" }).unwrap();
        setSavedItems((prev) => new Set(prev).add(stringId));
        alert("News saved successfully!");
      }
    } catch (err) {
      console.error("Error toggling save/unsave:", err);
      alert("Failed to perform action.");
    }
  };


  const [savedItems, setSavedItems] = useState(() => {
    const stored = localStorage.getItem("savedItems");
    try {
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch (e) {
      console.error("Failed to parse savedItems:", e);
      return new Set();
    }
  });
  useEffect(() => {
    localStorage.setItem("savedItems", JSON.stringify([...savedItems]));
  }, [savedItems]);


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

  const toggleOptions = (index) => {
    setActiveShareIndex((prev) => (prev === index ? null : index));
  };

  const handleLikeNews = async (newsId) => {
    if (!userId || !newsId) return;
    try {
      await likeNews({ id: newsId, userId }).unwrap();
      setLikedItems((prev) => new Set(prev).add(String(newsId)));
      if (newsId === newsItem._id) {
        setLikeCount((prev) => prev + 1);
      }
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
      if (newsId === newsItem._id) {
        setLikeCount((prev) => (prev > 0 ? prev - 1 : 0));
      }
    } catch (err) {
      console.error("Unlike failed:", err);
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

  const newsData = location.state?.newsData;

  console.log("Received News Data:", newsData);

  const {
    data: latestNewsData,
    isLoading: latestLoading,
    error: latestError,
  } = useGetAllLatestNewsProductsQuery();

  console.log("latestNewsData", latestNewsData);
  // console.log("LikeBy", latestNewsData.products.LikeBy)

  const {
    data: subcategoryData,
    isLoading: isSubLoading,
    error: subError,
  } = useGetAllSubcategoriesQuery();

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

  const {
    data: offerData,
    isLoading: isOfferLoading,
    error: offerError,
    refetch: refetchOfferNews,
  } = useGetOfferNewsByIdQuery(id);
  console.log("✅ Offer API Response:", offerData);

  const allProducts = useMemo(() => {
    const approved = subcategoryData?.subcategories?.flatMap((sub) => sub.products || []) || [];
    const latest = latestNewsData?.latestNews?.flatMap((news) => news.products || []) || [];
    return [...approved, ...latest];
  }, [subcategoryData, latestNewsData]);

  const newsItem = useMemo(() => {
    return (
      newsData ||
      offerData?.data?.find((item) => item._id === id) ||
      allProducts.find((item) => item._id === id) ||
      {}
    );
  }, [newsData, offerData, allProducts, id]);


  // Fallbacks to avoid destructuring undefined
  const {
    image = "",
    MainHeadline = "",
    Subheadline = "",
    Description = "",
    date = "",
    reporter = "",
    ViewBy = [],
    LikeBy = []
  } = newsItem;

  useEffect(() => {
    setLikeCount(LikeBy.length);
    setViewCount(ViewBy.length);
  }, [LikeBy, ViewBy]);

  const renderDescription = (html) => {
    return parse(html, {
      replace: (domNode) => {
        if (
          domNode.name === "a" &&
          domNode.attribs &&
          domNode.attribs.href
        ) {
          return (
            <Link href={domNode.attribs.href}>
              {domToReact(domNode.children)}
            </Link>
          );
        }
      },
    });
  };



  useEffect(() => {
    const updateView = async () => {
      if (userId && newsItem._id) {
        try {
          await viewNews({ id: newsItem._id, userId });
          setViewCount((prev) => prev + 1);
        } catch (err) {
          console.error("View count update failed:", err);
        }
      }
    };

    updateView();
  }, [newsItem._id, userId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % latestNews.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (isSubLoading || isOfferLoading) return <div>Loading...</div>;
  if (subError || offerError) return <div>Error loading data.</div>;


  if (!newsItem || Object.keys(newsItem).length === 0)
    return <div>No news found for this ID.</div>;
  const restNews = latestNewsData?.latestNews?.flatMap(subcat => subcat.products || []) || [];
  const shareUrl = `https://shubprabhat-userside.onrender.com/#/home/read-news/${id}`;

  const encodedText = encodeURIComponent(
  `*${MainHeadline}*\n\n📷 Image: https://shubprabhat-userside.onrender.com/shubh.png\n📎 Read Full News:\n${shareUrl}`
);



  const title = MainHeadline || "Check out this news!";
  console.log("✅ newsItem used:", newsItem);
  console.log("📦 From location.state:", newsData);
  console.log("🌐 From API:", offerData);


  return (
    <div className="font-marathi scrollbar-hidden">

      <div className="px-4 md:px-12 py-2">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-700 hover:text-blue-900 transition-colors"
        >
          <TfiControlBackward />
          <span className="text-md font-medium">Go Back</span>
        </button>
      </div>
      <div className="flex flex-col md:flex-row px-4 md:px-12 gap-6 w-full max-w-[1400px] mx-auto">

        <div className=" md:px-2 pb-10 w-full md:w-1/2 md:h-[1000px] h-[600px] overflow-y-scroll scrollbar-hide">
          {/* 📝 Headline + Subheadline */}
          <div className="py-2 text-xl">
            <div
              className="cursor-pointer"
              onClick={async () => {
                if (userId) {
                  try {
                    await viewNews({ id: newsItem._id, userId });
                    setViewCount((prev) => prev + 1);
                    console.log("View count updated for:", newsItem._id);
                  } catch (err) {
                    console.error("Failed to update view count", err);
                  }
                }

                navigate(`/home/reader/${newsItem._id}`, {
                  state: { newsData: newsItem },
                });
              }}
            >
              <>
                <h1
                  className="text-2xl font-bold leading-relaxed break-words max-w-xs lg:hidden"

                  dangerouslySetInnerHTML={{ __html: newsItem.MainHeadline }}
                ></h1>

                <h1
                  className="lg:text-4xl text-2xl font-bold leading-relaxed break-words hidden lg:block max-w-2xl"

                  dangerouslySetInnerHTML={{ __html: newsItem.MainHeadline }}
                ></h1>

              </>
              <>
                <p
                  className="text-md leading-relaxed break-words block lg:hidden max-w-xs"

                  dangerouslySetInnerHTML={{ __html: newsItem.Subheadline }}
                ></p>

                <p
                  className="lg:text-xl text-md leading-relaxed break-words hidden lg:block max-w-2xl"

                  dangerouslySetInnerHTML={{ __html: newsItem.Subheadline }}
                ></p>

              </>
            </div>
          </div>

          {/* 🖼️ Image */}
          <div
            className="cursor-pointer mb-4 "
            onClick={async () => {
              if (userId) {
                try {
                  await viewNews({ id: newsItem._id, userId });
                  setViewCount((prev) => prev + 1);
                  console.log("View count updated for:", newsItem._id);
                } catch (err) {
                  console.error("Failed to update view count", err);
                }
              }

            }}
          >
            <img
              src={image}
              className="w-full h-full object-contain"
              alt="News"
            />
          </div>
          {/* 👤 Reporter & Actions */}
          <div className="flex flex-col sm:flex-row justify-between text-gray-600 text-md gap-2">
            <div className="flex md:hidden lg:hidden relative  items-end justify-end">
              {/* Share Button */}
              <button
                onClick={() => toggleOptions(0)}
                className="w-8 h-8 md:w-10 md:h-10 lg:w-10 lg:h-10 rounded-full flex items-center justify-center bg-blue-950 text-white"
              >
                <CiShare2 size={22} />
              </button>

              {/* Share Options Popup - appears ABOVE the button */}
              {activeShareIndex === 0 && (
                <div
                  ref={shareRef}
                  className="absolute bottom-12 left-2/3 -translate-x-1/2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48 z-0"
                >
                  {/* Social Share Icons */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/124/124010.png"
                      alt="fb"
                      className="w-8 h-8 rounded-full"
                    />
                  </a>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
                      alt="wa"
                      className="w-8 h-8 rounded-full"
                    />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733579.png"
                      alt="tw"
                      className="w-8 h-8 rounded-full"
                    />
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/2111/2111646.png"
                      alt="telegram"
                      className="w-8 h-8 rounded-full"
                    />
                  </a>
                </div>
              )}
            </div>
            <p className="font-semibold mt-4">
              Article By: {reporter?.ReporterName || "Shubh Prabhat"}
            </p>

            <div className="flex gap-2">
              <div className="hidden md:flex lg:flex relative items-center justify-center">
                {/* Share Button */}
                <button
                  onClick={() => toggleOptions(0)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-950 text-white"
                >
                  <CiShare2 size={22} />
                </button>

                {/* Share Options Popup - appears ABOVE the button */}
                {activeShareIndex === 0 && (
                  <div
                    ref={shareRef}
                    className="absolute bottom-12 -left-12 -translate-x-1/2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48 z-0"
                  >
                    {/* Social Share Icons */}
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/124/124010.png"
                        alt="fb"
                        className="w-8 h-8 rounded-full"
                      />
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
                        alt="wa"
                        className="w-8 h-8 rounded-full"
                      />
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <FaXTwitter className="w-8 h-8 text-black" />
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/2111/2111646.png"
                        alt="telegram"
                        className="w-8 h-8 rounded-full"
                      />
                    </a>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* 🕒 Last Updated */}
          <p className="text-gray-400 mt-2">
            Updated:{" "}
            {newsData?.updatedAt
              ? new Date(newsData.updatedAt).toLocaleString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })
              : "N/A"}
          </p>


          {/* 📄 Description */}
          <div className="text-black space-y-5 lg:mt-12 mt-4">
            {/* Plain text paragraphs */}


            <div
              className="text-black text-xl text-justify lg:mt-8 mt-4"
              style={{
                lineHeight: "1.8",
                wordSpacing: "-0.1em",
                letterSpacing: "0em",
              }}
            >
              <RenderRichContent html={Description} />
            </div>
          </div>

        </div>


        {/* RIGHT SIDE */}
        <div className="w-full md:w-1/2  px-1 md:px-0 md:ml-12">
          <div className="lg:pr-16">
            <h1 className="bg-[#12294A] p-3 text-red-600 rounded-t-xl">
              Latest News
            </h1>

            {/* --- Dropdowns --- */}
            <MarqueeTicker approvedProducts={approvedProducts} />

            {/* lasetes news  */}

            <div className="space-y-4   overflow-y-scroll h-64 md:h-96 scrollbar-hide">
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
                              className="text-md md:text-md text-gray-800 "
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
          <div className="md:w-full flex flex-col gap-6 pb-4 pt-1 h-96 mt-12 overflow-y-scroll  scrollbar-hide">
            {restNews.map((item, index) => (
              <div key={item._id || index} className="flex items-start gap-4">
                <div
                  className="cursor-pointer"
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
                  <img
                    src={item.image}
                    alt="news"
                    className="w-20 h-20 object-cover rounded-md"
                  />
                </div>

                <div className="space-y-2 md:space-y-4">
                  <p className="text-gray-500 text-base md:text-xl">
                    {new Date(item.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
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
                      className="text-md md:text-xl text-gray-800"
                      dangerouslySetInnerHTML={{
                        __html:
                          item.MainHeadline?.length > 40
                            ? item.MainHeadline.slice(0, 40) + "..."
                            : item.MainHeadline || "",
                      }}
                    ></p>
                  </div>



                  <button
                    className="text-red-500 underline text-sm md:text-lg"
                    onClick={async () => {
                      if (userId) {
                        try {
                          await viewNews({ id: item._id, userId }); // 🔁 Call the API to increase view count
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
                    Read News
                  </button>

                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ReadNews;
