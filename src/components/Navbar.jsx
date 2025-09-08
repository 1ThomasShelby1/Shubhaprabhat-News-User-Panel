import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import {
  useGetAllSubcategoriesQuery,
  useGetAllCategoriesQuery,
  useGetSubcategoriesByCategoryIdQuery,
  useGetPdfQuery,
  useGetApprovedNewsQuery,
  useGetAllMainHeadlinesProductsQuery,
} from "../Features/Categories/categoryApi";
import { clearUser } from "../Features/auth/authSlice";
import MarqueeTicker from "../components/home/Marquee"
import { CiSearch } from "react-icons/ci";
import { requestFirebaseNotificationPermission } from "../firebase";

const Navbar = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openCategoryId, setOpenCategoryId] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const desktopDropdownRef = useRef(null);
  const mobileDropdownRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  useEffect(() => {
    const sendTokenIfUserExists = async () => {
      if (user) {
        try {
          const token = await requestFirebaseNotificationPermission();
          console.log("🔔 FCM token sent to backend:", token);
        } catch (error) {
          console.error("🚫 Failed to get FCM token:", error);
        }
      }
    };

    sendTokenIfUserExists();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // ✅ Check if click was outside both dropdowns
      const clickedOutsideDesktop =
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(event.target);

      const clickedOutsideMobile =
        mobileDropdownRef.current &&
        !mobileDropdownRef.current.contains(event.target);

      const clickedOutsideProfile =
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target);

      if (clickedOutsideDesktop && clickedOutsideMobile && clickedOutsideProfile) {
        setOpenCategoryId(null);
        setShowDropdown(false);
        setShowCategoryDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const { data: categoriesData } = useGetAllCategoriesQuery();
  const { data: subcategoryData } = useGetAllSubcategoriesQuery();
  const [allSubsByCategory, setAllSubsByCategory] = useState({});
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const speed = 1.2;

  const marqueeRef = useRef(null);
  const marqueeWrapperRef = useRef(null);
  const marqueeItemsRef = useRef([]);
  const [translateX, setTranslateX] = useState(0);
  const [arrivingIndex, setArrivingIndex] = useState(0);

  const [pauseMarquee, setPauseMarquee] = useState(false);
  const [fetchPdf, setFetchPdf] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [expandedCategoryId, setExpandedCategoryId] = useState(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading, isError } = useGetApprovedNewsQuery();
  const { data: allNewsData = {} } = useGetAllSubcategoriesQuery();
  const subcategories = Array.isArray(allNewsData.subcategories) ? allNewsData.subcategories : [];
  const { data: mainHeadlinesData = {} } = useGetAllMainHeadlinesProductsQuery();
  const categoryDropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);


  useEffect(() => {
    console.log("MainHeadlines API response:", mainHeadlinesData);
  }, [mainHeadlinesData]);

  console.log("✅ API full response:", data);

  const approvedNews = data?.data || [];

  const { data: pdfData, isFetching } = useGetPdfQuery(undefined, {
    skip: !shouldFetch,
  });

  const searchableItems = useMemo(() => {
    const items = [];

    // Approved news (from useGetApprovedNewsQuery)
    approvedNews?.forEach((news) => {
      items.push({
        label: news.MainHeadline,
        type: "News Headline",
        data: news,
      });
      items.push({
        label: news.Subheadline,
        type: "Subheadline",
        data: news,
      });
      if (news.status) {
        items.push({
          label: news.status,
          type: "News Tag",
          data: news,
        });
      }
    });

    // Subcategories
    subcategoryData?.subcategories?.forEach((sub) => {
      items.push({
        label: sub.name,
        type: "Subcategory",
        data: sub,
      });
    });

   


    // Categories
    categoriesData?.forEach((cat) => {
      items.push({
        label: cat.name,
        type: "Category",
        data: cat,
      });
    });

    mainHeadlinesData?.MainHeadlines?.forEach((headlineGroup) => {
      (headlineGroup.products || []).forEach((product) => {
        if (product?.MainHeadline) {
          items.push({
            label: product.MainHeadline,
            type: "News Headline",
            data: product,
          });
        }
      });
    });

    items.push({ label: "Trending News", type: "Static Section" });
    items.push({ label: "Latest Headlines", type: "Static Section" });

    return items;
  }, [approvedNews, subcategoryData, categoriesData, mainHeadlinesData]);

  const mainHeadlineItems =
    mainHeadlinesData?.MainHeadlines?.flatMap((item) =>
      (item.products || []).map((product) => ({
        label: product.MainHeadline,
        type: "News Headline",
        data: product,
      }))
    ) || [];

  const combinedSearchableItems = useMemo(() => {
    return [...searchableItems, ...mainHeadlineItems];
  }, [searchableItems, mainHeadlineItems]);

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    // 📰 From subcategories[].products[] (Headlines & Subheadlines)
    const matchedNews = subcategories.flatMap((subcategory) =>
      subcategory.products
        .filter((product) =>
          product.MainHeadline?.toLowerCase().includes(query) ||
          product.Subheadline?.toLowerCase().includes(query)
        )
        .map((product) => ({
          type: "News Headline",
          label: product.MainHeadline,
          data: product,
        }))
    );

    // 🔍 From searchableItems (static sections, categories, subcategories)
    const matchedSearchableItems = searchableItems.filter((item) =>
      item.label?.toLowerCase().includes(query)
    );

    return [...matchedNews, ...matchedSearchableItems];
  }, [searchQuery, subcategories, searchableItems]);

  const decodeHTMLEntities = (text) => {
    const doc = new DOMParser().parseFromString(text, "text/html");
    return doc.documentElement.textContent;
  };



  useEffect(() => {
    if (pdfData?.data?.length > 0) {
      pdfData.data.forEach((pdf) => {
        if (pdf.image) {
          window.open(pdf.image, "_blank");
        }
      });
      setShouldFetch(false); // reset
    }
  }, [pdfData]);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    setShowSearch(false); // Optional: hide search bar after search
  };

  const approvedProducts =
    subcategoryData?.subcategories
      ?.flatMap((sub) => sub.products || [])
      .filter((product) => product.status === "approved") || [];

  useEffect(() => {
    if (!approvedProducts.length || !marqueeRef.current) return;
    let animationId;
    let timeoutId;

    // Wait a moment before starting animation to ensure DOM is ready
    timeoutId = setTimeout(() => {
      const animate = () => {
        if (!pauseMarquee) {
          setTranslateX((prev) => {
            const totalWidth = marqueeRef.current.scrollWidth;
            return (prev + 1) % totalWidth;
          });

          const wrapperRect = marqueeWrapperRef.current?.getBoundingClientRect();
          if (!wrapperRect) return;

          // Track the arriving headline
          let closestIndex = null;
          let minDiff = Infinity;

          marqueeItemsRef.current.forEach((el, index) => {
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const diff = Math.abs(rect.left - wrapperRect.left);
            if (diff < minDiff) {
              minDiff = diff;
              closestIndex = index % approvedProducts.length;
            }
          });

          if (closestIndex !== null) {
            setArrivingIndex(closestIndex);
          }
        }
        animationId = requestAnimationFrame(animate);
      };

      animationId = requestAnimationFrame(animate);
    }, 300); // Delay by 300ms to let DOM stabilize

    return () => {
      cancelAnimationFrame(animationId);
      clearTimeout(timeoutId);
    };
  }, [pauseMarquee, approvedProducts]);

  useEffect(() => {
    const highlightAllMatches = () => {
      const contentArea = document.getElementById("content-area");
      if (!contentArea || !searchQuery) return;

      const regex = new RegExp(`(${searchQuery})`, "gi");

      const walker = document.createTreeWalker(
        contentArea,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            if (
              node.parentNode &&
              node.parentNode.nodeName !== "SCRIPT" &&
              node.parentNode.nodeName !== "STYLE" &&
              node.nodeValue.trim() !== ""
            ) {
              return NodeFilter.FILTER_ACCEPT;
            }
            return NodeFilter.FILTER_SKIP;
          },
        },
        false
      );

      const nodes = [];
      while (walker.nextNode()) {
        nodes.push(walker.currentNode);
      }

      nodes.forEach((node) => {
        const parent = node.parentNode;
        const originalText = node.nodeValue;

        if (regex.test(originalText)) {
          const newHTML = originalText.replace(
            regex,
            `<mark class="bg-yellow-200">$1</mark>`
          );
          const span = document.createElement("span");
          span.innerHTML = newHTML;
          parent.replaceChild(span, node);
        }
      });
    };

    highlightAllMatches();

    // Optional: cleanup highlights if search is cleared
    return () => {
      const contentArea = document.getElementById("content-area");
      if (!contentArea) return;

      // Remove all <mark> and restore original text
      const marks = contentArea.querySelectorAll("mark");
      marks.forEach((mark) => {
        const parent = mark.parentNode;
        parent.replaceChild(document.createTextNode(mark.textContent), mark);
      });
    };
  }, [searchQuery]);



  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setOpenCategoryId(null);
        setShowDropdown(false);
        setShowCategoryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const highlightMatch = (text) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery})`, "gi");
    return text.replace(regex, `<mark class="bg-yellow-200">$1</mark>`);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }

      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setOpenCategoryId(null);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(clearUser());
    setShowDropdown(false);
    navigate("/");
  };

  useEffect(() => {
    const fetchAllSubs = async () => {
      if (!categoriesData) return;
      const subsData = {};
      for (const category of categoriesData) {
        try {
          const res = await fetch(
            `https://shubh-prabhat-news-backend.onrender.com/admin/subcategories/service/${category._id}`
          );
          const json = await res.json();
          subsData[category._id] = {
            categoryName: json.product?.service?.name || category.name,
            subcategories: Array.isArray(json.product?.subcategories)
              ? json.product.subcategories
              : [],

          };
        } catch (error) {
          console.error("Error fetching subcategories for", category.name, error);
        }
      }
      setAllSubsByCategory(subsData);
    };
    fetchAllSubs();
  }, [categoriesData]);

  const toggleCategoryDropdown = (catId) => {
    setOpenCategoryId((prev) => (prev === catId ? null : catId));
  };

  return (
    <div className="font-marathi sticky top-0 z-50 bg-white">
      <div className="py-2 px-4 sm:px-14">
        <div className="flex items-center justify-between text-white">

          <button
            type="button"
            onClick={() => navigate("/Epaper")}
            className="md:px-7 sm:px-0 py-2 w-24 h-10 text-xs md:text-xl whitespace-nowrap md:w-48 rounded-md text-white bg-gradient-to-r from-[#0B0F3B] to-[#E30613]"
          >
            👉 इ-पेपर वाचा
          </button>

          <Link to="/home">
            <div className="flex justify-center items-center text-center -ml-8">
              <h1 className="text-red-600 text-2xl sm:text-5xl font-semibold text-center ">
                शुभ&nbsp;प्रभात
              </h1>
            </div>
          </Link>

          {/* Mobile menu toggle button */}
          <div className="sm:hidden relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-red-600 text-2xl"
            >
              {isMenuOpen ? <FaTimes /> : <FaBars />}
            </button>

            {isMenuOpen && (
              <div
                ref={profileDropdownRef}
                className="absolute -right-4 top-full mt-2 w-screen bg-white text-black p-4 rounded shadow-md z-50 space-y-4 max-h-[80vh] overflow-y-auto"
              >
                {/* ⬇️ Profile Section (BOTTOM) */}
                <div className="border-t border-gray-300 pt-4 mt-8">
                  {user ? (
                    <div className="relative space-y-2">
                      <div className="flex items-center gap-3">
                        <img
                          src="/Group 37131.svg"
                          alt="Profile"
                          className="w-10 h-10 rounded-full cursor-pointer"
                          onClick={() => setShowDropdown(!showDropdown)}
                        />
                        <span className="text-[#0B0F3B] font-semibold">
                          {user?.Name || "User"}
                        </span>
                      </div>

                      {showDropdown && (
                        <div className="bg-white border border-gray-200 rounded-md shadow-md p-4 space-y-2 text-sm text-gray-800" >
                          <p><strong>Name:</strong> {user?.Name || "N/A"}</p>
                          <p><strong>Phone:</strong> {user?.contactNo || "N/A"}</p>
                          <p><strong>Email:</strong> {user?.email || "N/A"}</p>

                          <button
                            onClick={() => {
                              navigate("/saved-news");
                              setIsMenuOpen(false);
                              setShowDropdown(false);
                              setShowCategoryDropdown(false);
                            }}
                            className="text-red-500 font-semibold underline"
                          >
                            Your Saved News
                          </button>

                          <button
                            onClick={() => {
                              handleLogout();
                              setIsMenuOpen(false);
                              setShowDropdown(false);
                              setShowCategoryDropdown(false);
                            }}
                            className="block w-full text-left text-red-600 hover:text-red-800"
                          >
                            Logout
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      className="w-full px-4 py-2 rounded-md text-white bg-gradient-to-r from-[#0B0F3B] to-[#E30613]"
                      onClick={() => {
                        navigate("/");
                        setIsMenuOpen(false);
                        setShowCategoryDropdown(false);
                      }}
                    >
                      Login / Sign Up
                    </button>
                  )}
                </div>

                {/* ➕ Others Section */}
                <div className="border-t pt-2">
                  {["Home", "About", "Categories", "Contact", "Saved News", "Blogs"].map((label) => (
                    <button
                      key={label}
                      onClick={() => {
                        navigate(
                          {
                            Home: "/home",
                            About: "/about",
                            Categories: "/categories",
                            Contact: "/contact",
                            "Saved News": "/saved-news",
                            Blogs: "/blogs",
                          }[label]
                        );
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-left py-2 text-[#0B0F3B] hover:text-red-600"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-4">
            {user ? (
              <div className="relative" ref={profileDropdownRef}>
                <img
                  src="/Group 37131.svg"
                  alt="Profile"
                  className="w-10 h-10 rounded-full cursor-pointer"
                  onClick={() => setShowDropdown(!showDropdown)}
                />

                {showDropdown && (
                  <>
                    {/* ⬇️ Triangle Arrow */}
                    <div className="absolute right-4 top-10 w-3 h-3 bg-white rotate-45 border-t border-l border-gray-200 z-40"></div>

                    {/* ⬇️ Dropdown Menu */}
                    <div className="absolute right-0 top-12 w-64 bg-white border border-gray-200 rounded-md shadow-lg p-4 space-y-2 text-sm text-gray-800 z-50">
                      <p><strong>Name:</strong> {user?.Name || "N/A"}</p>
                      <p><strong>Phone:</strong> {user?.contactNo || "N/A"}</p>
                      <p><strong>Email:</strong> {user?.email || "N/A"}</p>

                      <button
                        onClick={() => {
                          navigate("/saved-news");
                          setIsMenuOpen(false);
                          setShowDropdown(false);
                          setShowCategoryDropdown(false);
                        }}
                        className="text-red-500 font-semibold underline"
                      >
                        Your Saved News
                      </button>

                      <button
                        onClick={() => {
                          handleLogout();
                          setIsMenuOpen(false);
                          setShowDropdown(false);
                          setShowCategoryDropdown(false);
                        }}
                        className="block w-full text-left text-red-600 hover:text-red-800"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                className="px-7 py-2 rounded-md text-white bg-gradient-to-r from-[#0B0F3B] to-[#E30613]"
                onClick={() => navigate("/")}
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      </div>

  {Object.keys(allSubsByCategory).length === 0 ? (
  // 🔄 Skeleton Loader
  <div
    className="hidden sm:flex bg-[#12294A] py-4 h-16 text-white justify-between items-center px-16 animate-pulse"
    ref={categoryDropdownRef}
  >
    <div className="flex items-center gap-6">
      <div className="w-8 h-8 bg-gray-500 rounded-full"></div>
      <div className="h-6 w-20 bg-gray-600 rounded-md"></div>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-6 w-24 bg-gray-600 rounded-md"></div>
      ))}
    </div>
    <div className="flex items-center gap-2">
      <div className="h-10 w-64 bg-gray-600 rounded-md"></div>
    </div>
  </div>
) : (
  // ✅ Actual Navbar Content
  <div
    className="hidden sm:flex bg-[#12294A] py-4 h-16 text-white justify-between items-center px-16"
    ref={desktopDropdownRef}
  >
    <div className="flex items-center gap-6">
      <Link to="/home">
        <img src="/Homeicon.svg" alt="Home" className="w-8 h-8" />
      </Link>

      {(() => {
        const priorityOrder = [
          "महाराष्ट्र",
          "शहरे",
          "विडीओ न्यूज",
          "क्राईम",
          "राजकारण",
          "साहित्य",
          " डेली शेअर",
        ];

        const noDropdownCategories = [
          "महाराष्ट्र",
          "विडीओ न्यूज",
          "क्राईम",
          "राजकारण",
          " डेली शेअर",
          "साहित्य",
        ];

        const validEntries = Object.entries(allSubsByCategory).filter(
          ([_, value]) => value.categoryName
        );

        const categorized = validEntries.reduce(
          (acc, [catId, value]) => {
            if (priorityOrder.includes(value.categoryName)) {
              acc.priority.push([catId, value]);
            } else {
              acc.others.push([catId, value]);
            }
            return acc;
          },
          { priority: [], others: [] }
        );

        const sortedPriority = priorityOrder
          .map((name) =>
            categorized.priority.find(([_, val]) => val.categoryName === name)
          )
          .filter(Boolean);

        return (
          <>
            {sortedPriority.map(([catId, { categoryName, subcategories }]) => {
              const isDirectNav = noDropdownCategories.includes(categoryName);
              const defaultSub = subcategories[0];

              return (
                <div key={catId} className="relative group">
                  <button
                    onClick={() => {
                      if (isDirectNav && defaultSub) {
                        // 👇 Redirect to page (no dropdown)
                        navigate(`/select-category/${defaultSub._id}`);
                      } else {
                        toggleCategoryDropdown(catId);
                      }
                    }}
                    className="text-white px-3 py-2 text-md hover:bg-red-600 rounded-md whitespace-nowrap max-w-xs truncate"
                  >
                    {categoryName}
                    {!isDirectNav && " ▾"}
                  </button>

                  {/* 🧾 Show Dropdown for non-direct categories only */}
                  {!isDirectNav && openCategoryId === catId && (
                    <div className="absolute top-full left-0 mt-2 bg-white shadow-lg rounded-md w-60 z-50 max-h-96 overflow-y-auto">
                      {subcategories.map((sub) => (
                        <div
                          key={sub._id}
                          className="border-b border-gray-200"
                        >
                          <button
                            onClick={() => {
                              setOpenCategoryId(null);
                              navigate(`/select-category/${sub._id}`);
                            }}
                            className="w-full text-left px-4 py-2 text-gray-800 hover:bg-red-100 font-medium"
                          >
                            <span className=" px-2 py-1 rounded-md inline-block">
                              {sub.name}
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
    


                  {/* ✅ Trending Button */}
                  <Link to="/blogs">
                    <button className="text-white px-3 py-2 text-lg hover:bg-red-600 rounded-md">
                      ट्रेंडिंग
                    </button>
                  </Link>

                  {/* ✅ Others Dropdown */}
                  {categorized.others.length > 0 && (
                    <div className="relative group">
                      <button
                        onClick={() => toggleCategoryDropdown("others")}
                        className="text-white px-3 py-2 text-md hover:bg-red-600 rounded-md whitespace-nowrap"
                      >
                        इतर ▾
                      </button>

                      {openCategoryId === "others" && (
                        <div className="absolute top-full left-0 mt-2 bg-white shadow-lg rounded-md w-60 z-50 max-h-96 overflow-y-auto">
                          {categorized.others.map(([catId, { categoryName, subcategories }]) => (
                            <div key={catId} className="border-b border-gray-300 group">
                              <button
                                onClick={() => toggleCategoryDropdown(catId)}
                                className="w-full text-left px-4 py-2 text-gray-900 hover:bg-red-100 font-semibold"
                              >
                                {categoryName}
                              </button>

                              {openCategoryId === catId && (
                                <div className="pl-4">
                                  {subcategories.map((sub) => (
                                    <button
                                      key={sub._id}
                                      onClick={() => {
                                        setOpenCategoryId(null);
                                        navigate(`/select-category/${sub._id}`);
                                      }}
                                      className="w-full text-left px-4 py-2 text-gray-800 hover:bg-red-100 font-medium"
                                    >
                                      {sub.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              );
            })()}




          </div>

          {/* 🔍 Search */}
          <div className="relative hidden md:hidden lg:flex items-center z-50">
            <div
              className={`relative flex items-center rounded-md transition-all duration-300 ease-in-out
          ${showSearch ? "bg-white w-64 px-2 py-1" : "bg-transparent w-10 p-2"}`}
            >
              {showSearch && (
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="outline-none text-black w-full text-sm pr-6 bg-transparent"
                />
              )}

              <button
                onClick={() => setShowSearch((prev) => !prev)}
                className="absolute right-2"
              >
                <CiSearch
                  size={24}
                  className={`${showSearch ? "text-blue-700" : "text-white"}`}
                />
              </button>
            </div>

            {/* 🔽 Search Results Dropdown */}
            {showSearch && searchQuery && (
              <div className="absolute top-12 left-0 bg-white rounded-md shadow-lg z-50 w-64 max-h-60 overflow-y-auto">
                {filteredResults.length > 0 ? (
                  filteredResults.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        if (item.type === "News Headline" || item.type === "Subheadline") {
                          navigate(`/home/reader/${item.data._id}`, { state: { newsData: item.data } });
                        } else if (item.type === "Subcategory") {
                          navigate(`/select-category/${item.data._id}`);
                        } else if (item.type === "Static Section" && item.label === "Trending News") {
                          document.querySelector("#trending-news")?.scrollIntoView({ behavior: "smooth" });
                        }
                        setShowSearch(false);
                        setSearchQuery("");
                      }}
                      className="p-2 hover:bg-gray-100 cursor-pointer text-sm border-b"
                    >
                      <div
                        className="font-semibold text-black flex items-center gap-1"
                        dangerouslySetInnerHTML={{
                          __html: `${item.type === "Main Headline" ? "📢 " : ""}${highlightMatch(decodeHTMLEntities(item.label))}`,
                        }}
                      ></div>

                      <div className="text-gray-400 text-xs">{item.type}</div>
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-gray-400 text-sm">No results found</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ✅ MOBILE VIEW NAVBAR WITH CATEGORY → SUBCATEGORY DROPDOWNS */}
      <div className="sm:hidden bg-[#12294A] text-white overflow-x-auto whitespace-nowrap px-4 py-2 scrollbar-hide relative z-50" ref={mobileDropdownRef}>
        <div className="flex items-center gap-3 w-max">

          {/* 🏠 Home Icon */}
          <Link to="/home">
            <img src="/Homeicon.svg" alt="Home" className="w-7 h-7" />
          </Link>

          {/* ➕ All Categories With Dropdowns */}
         {(() => {
  const priorityOrder = ["महाराष्ट्र", "शहरे", "विडीओ न्यूज", "क्राईम", "राजकारण", "साहित्य", " डेली शेअर"];
  
  const noDropdownCategories = ["महाराष्ट्र", "विडीओ न्यूज", "क्राईम", "राजकारण", " डेली शेअर", "साहित्य"];

  const validEntries = Object.entries(allSubsByCategory).filter(
    ([_, value]) => value.categoryName
  );

  const categorized = validEntries.reduce(
    (acc, [catId, value]) => {
      if (priorityOrder.includes(value.categoryName)) {
        acc.priority.push([catId, value]);
      } else {
        acc.others.push([catId, value]);
      }
      return acc;
    },
    { priority: [], others: [] }
  );

  const sortedPriority = priorityOrder
    .map((name) => categorized.priority.find(([_, val]) => val.categoryName === name))
    .filter(Boolean);

  return (
    <>
      {/* ➕ Priority Categories */}
      {sortedPriority.map(([catId, { categoryName, subcategories }]) => {
        const isDirectNav = noDropdownCategories.includes(categoryName);
        const defaultSub = subcategories[0];

        return (
          <div key={catId} className="relative inline-block">
            <button
              onClick={() => {
                if (isDirectNav && defaultSub) {
                  setOpenCategoryId(null);
                  navigate(`/select-category/${defaultSub._id}`);
                } else {
                  setOpenCategoryId((prev) => (prev === catId ? null : catId));
                }
              }}
              className="text-white px-2 py-1 text-sm hover:bg-red-600 rounded-md scrollbar-hide"
            >
              {categoryName} {!isDirectNav && "▾"}
            </button>

            {/* 🔽 Show dropdown only if not direct nav and currently opened */}
            {!isDirectNav && openCategoryId === catId && (
              <div className="fixed top-24 left-36 right-4 bg-white text-black rounded-md shadow-lg z-[9999] max-h-64 w-32 border border-gray-300 overflow-y-auto">
                {subcategories.map((sub) => (
                  <button
                    key={sub._id}
                    onClick={() => {
                      setOpenCategoryId(null);
                      navigate(`/select-category/${sub._id}`);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-red-100 border-b border-gray-200"
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}



                {/* 🔥 Trending */}
                <Link to="/blogs">
                  <button className="text-white px-2 py-1 text-sm hover:bg-red-600 rounded-md">
                    ट्रेंडिंग
                  </button>
                </Link>

                {/* 📁 Others → as a dropdown with subcategories */}
                {categorized.others.length > 0 && (
                  <div className="relative inline-block" >
                    <button
                      onClick={() => {
                        setOpenCategoryId((prev) => (prev === "others" ? null : "others"));
                      }}
                      className="text-white px-2 py-1 text-sm hover:bg-red-600 rounded-md"
                    >
                      इतर ▾
                    </button>

                    {openCategoryId === "others" && (
                      <div className="fixed top-24 left-36 right-4 bg-white text-black rounded-md shadow-lg z-[9999] max-h-64 w-44 border border-gray-300 overflow-y-auto">
                        {categorized.others.map(([catId, { categoryName, subcategories }]) => (
                          <div key={catId} className="border-b border-gray-300">
                            <p className="px-4 py-2 text-sm font-semibold bg-gray-100">
                              {categoryName}
                            </p>
                            {subcategories.map((sub) => (
                              <button
                                key={sub._id}
                                onClick={() => {
                                  setOpenCategoryId(null);
                                  navigate(`/select-category/${sub._id}`);
                                }}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-red-100 border-t border-gray-200"
                              >
                                {sub.name}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>
      {isLoading ? (
        <div className="w-full bg-gray-100 animate-pulse px-16 py-4">
          <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
          <div className="h-6 bg-gray-300 rounded w-2/4"></div>
        </div>
      ) : (
        <MarqueeTicker approvedProducts={approvedProducts} />
      )}

    </div>
  );
};

export default Navbar;
