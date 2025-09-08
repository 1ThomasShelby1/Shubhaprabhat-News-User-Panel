import React, { useState, useEffect } from "react";
import { TbMathGreater } from "react-icons/tb";
import { useGetSubcategoriesByCategoryIdQuery } from "../../Features/Categories/categoryApi";
import FavSubjectNews from "./FavSubjectNews";

const SelectFavSubject = ({ categoryId, initialSubcategoryId, hideHeader = false }) => {

  const { data, isLoading, error } = useGetSubcategoriesByCategoryIdQuery(categoryId, {
    skip: !categoryId,
  });

  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubcategoryId || null);

  useEffect(() => {
    if (initialSubcategoryId) {
      setSelectedSubjectId(initialSubcategoryId);
    } else if (data?.product?.subcategories?.length > 0) {
      setSelectedSubjectId(data.product.subcategories[0]._id);
    }
  }, [initialSubcategoryId, data]);

  if (!categoryId && !initialSubcategoryId) return null;
  if (isLoading) return <div className="p-5">Loading subcategories...</div>;
  if (error) return <div className="p-5 text-red-500">This Category News is Not available Now.</div>;

  return (
    <div className="font-marathi">
      {!hideHeader && (
        <div className="bg-blue-950 text-white flex justify-between lg:py-5 lg:px-16 p-4">
          <h2 className="lg:text-3xl">Select Your Favorite Subject</h2>
          <div className="flex items-center">
            <span>Scroll Horizontal</span>
            <TbMathGreater />
            <TbMathGreater />
            <TbMathGreater />
          </div>
        </div>
      )}


      <div
        className={`flex justify-start gap-4 overflow-x-auto px-4 py-2 ${hideHeader ? "" : "bg-[#223754]"
          }`}
      >
        {data?.product?.subcategories?.map((subcategory) => (
          <div
            key={subcategory._id}
            onClick={() => setSelectedSubjectId(subcategory._id)}
            className={`text-white px-4 py-2 cursor-pointer text-xl font-medium ${selectedSubjectId === subcategory._id ? "bg-red-600" : "hover:bg-red-600"
              }`}
          >
            {subcategory.name}
          </div>
        ))}
      </div>
      {selectedSubjectId && <FavSubjectNews subcategoryId={selectedSubjectId} />}
    </div>
  );
};

export default SelectFavSubject;
