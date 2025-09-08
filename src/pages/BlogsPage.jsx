import React, { useState, useRef, useEffect } from "react";
import { VscEye } from "react-icons/vsc";
import { CiShare2, CiBookmark } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import { useGetOfferNewsQuery } from "../Features/Categories/categoryApi";
import { useSelector } from "react-redux";

const SavedNews = ({ hideBookmarkAndEye = false }) => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetOfferNewsQuery();
  const offers = data?.data || [];
  const [activeShareIndex, setActiveShareIndex] = useState(null);
  const shareRef = useRef();
  const [charLimit, setCharLimit] = useState(200);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      // Tailwind 'md' breakpoint is 768px
      if (width >= 768 && width < 1024) {
        setCharLimit(100);
      } else {
        setCharLimit(200);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);


  const toggleOptions = (index) => {
    setActiveShareIndex(prev => (prev === index ? null : index));
  };

  // Close share options on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setActiveShareIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) {
    return <div className="text-center py-10 text-gray-500">Loading...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-500">Failed to load news.</div>;
  }

  return (
    <div className="font-marathi">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12 py-10 px-10 ">
        {offers.map((item, index) => {
          const shareUrl = `https://shubprabhat-userside.onrender.com/#/home/readnewss/${item._id}`;
          const title = item.MainHeadline;

          return (
            <div key={item._id || index} className="rounded-xl overflow-hidden relative border-2 p-4 flex flex-col justify-between h-[500px]">
              {/* Image */}
              <div
                className="cursor-pointer inline-block"
                onClick={() =>
                  navigate(`/home/readnewss/${item._id}`, {
                    state: { newsData: item },
                  })
                }
              >
                <img
                  src={item.image}
                  alt={`News ${index}`}
                  className="w-full h-52 object-contain rounded-md"
                />
              </div>

              {/* Date & Share */}
              <div className="flex justify-between py-2 items-center">
                <p className="text-gray-400">
                  {new Date(item.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>

                <div className="flex gap-x-3 items-center relative">
                  {/* Share Button */}
                  <div
                    className="bg-blue-950 p-2 rounded-full text-white cursor-pointer w-8 h-8"
                    onClick={() => toggleOptions(index)}
                  >
                    <CiShare2 size={16} />
                  </div>

                  {/* Popup above the button */}
                  {activeShareIndex === index && (
                    <div
                      ref={shareRef}
                      className="absolute bottom-full mb-2 right-0 z-50 p-3 bg-white border border-gray-300 rounded-lg shadow-lg flex gap-3 w-48"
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
              </div>

              {/* Content (title + desc) */}
              <div className="flex-grow">
                <div
                  className="cursor-pointer"
                  onClick={() =>
                    navigate(`/home/readnewss/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                >
                  <h3
                    className="text-lg mb-2 font-medium leading-snug break-words"
                    dangerouslySetInnerHTML={{
                      __html: item.MainHeadline
                        ? [...item.MainHeadline.matchAll(/.{1,30}/g)]
                          .map((line) => line[0])
                          .join("<br>")
                        : "",
                    }}
                  ></h3>

                  <p
                    className="text-gray-500 text-sm text-justify leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: item.Description
                        ? (
                          item.Description.slice(0, charLimit) +
                          (item.Description.length > charLimit ? "..." : "")
                        )
                          .split(/\n|(?<=\.)\s/)
                          .map((line) => `<span>${line}</span>`)
                          .join("<br>")
                        : "",
                    }}
                  ></p>

                </div>
              </div>

              {/* Read Blog Button - pinned to bottom */}
              <div className="pt-3">
                <button
                  className="text-red-500 underline text-sm md:text-lg"
                  onClick={() =>
                    navigate(`/home/readnewss/${item._id}`, {
                      state: { newsData: item },
                    })
                  }
                >
                  Read Blog
                </button>
              </div>
            </div>

          );
        })}
      </div>
    </div>
  );
};

export default SavedNews;
