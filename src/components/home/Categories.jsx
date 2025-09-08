import React, { useState, useEffect, useRef } from "react";
import {
  IoMdNotificationsOutline,
  IoIosHeartEmpty,
} from "react-icons/io";
import { IoNewspaperOutline } from "react-icons/io5";
import { CiHeadphones, CiSaveDown1 } from "react-icons/ci";
import { useGetAllCategoriesQuery } from "../../Features/Categories/categoryApi";
import { Link } from "react-router-dom";

const fallbackIcons = [
  <span className="text-[24px] sm:text-[40px]"><IoMdNotificationsOutline /></span>,
  <span className="text-[24px] sm:text-[40px]"><IoNewspaperOutline /></span>,
  <span className="text-[24px] sm:text-[40px]"><IoIosHeartEmpty /></span>,
  <span className="text-[24px] sm:text-[40px]"><CiHeadphones /></span>,
  <span className="text-[24px] sm:text-[40px]"><CiSaveDown1 /></span>,
];


const Categories = ({ onSelectCategory, autoSelectFirst = true }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const trendingRef = useRef(null);

  const { data, error, isLoading } = useGetAllCategoriesQuery();
  console.log("📦 Total Categories Fetched:", data?.length, data);

  useEffect(() => {
    if (autoSelectFirst && data && data.length > 0) {
      onSelectCategory(data[0]._id);
    }
  }, [data, onSelectCategory, autoSelectFirst]);

  if (isLoading) return <p className="p-10">Loading...</p>;
  if (error) return <p className="p-10 text-red-500">Failed to fetch categories.</p>;

  return (
    <div className="bg-gray-100 p-8 space-y-6 id=content-area">
      {/* Header */}
      <div className="flex items-center gap-12 px-12">
        <h3 className="text-2xl whitespace-nowrap text-blue-900 -ml-16 md:ml-0 lg:ml-0">Categories</h3>
        <div className="flex-grow hidden md:block h-2 bg-red-600 rounded-full"></div>
        <Link to="/categories">
          <h3 className="text-xl ml-24 md:ml-0 lg:ml-0 whitespace-nowrap">View All</h3>
        </Link>
      </div>

      {/* Scroll container */}
      <div ref={trendingRef} className="overflow-x-auto whitespace-nowrap scrollbar-hide py-4">
        <div className="inline-flex gap-6 px-10">
          {data?.map((item, index) => (
            <div
              key={item._id || index}
              onClick={() => {
                setSelectedIndex(index);
                onSelectCategory(item._id);
              }}
              className={`group relative bg-white rounded-xl p-6 text-center overflow-hidden min-w-[250px] cursor-pointer shadow transition-all duration-300
                ${selectedIndex === index ? "border-2 border-dashed border-red-600" : "border border-transparent"}
              `}
            >
              {/* Floating Icon */}
              <div
                className={`absolute -top-2 -right-2 
    p-2 sm:p-5 
    w-14 h-14 sm:w-auto sm:h-auto
    rounded-full flex items-center justify-center shadow-md 
    ${selectedIndex === index ? "bg-red-600" : "bg-blue-950"}`}
>
                <div className="text-white text-2xl">
                  {fallbackIcons[index % fallbackIcons.length]}
                </div>
              </div>

              <div className="h-1 mt-16 bg-gradient-to-r from-blue-900 to-red-600 rounded-full"></div>

              <p className="mt-4 text-black text-md leading-relaxed whitespace-pre-line">
                {item.name || "No Name"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Categories;
