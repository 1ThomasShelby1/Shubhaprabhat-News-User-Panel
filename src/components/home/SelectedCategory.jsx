import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetAllSubcategoriesQuery,
  useGetSubcategoryByIdQuery,
} from "../../Features/Categories/categoryApi";

const SelectSubjectPage = () => {
  const { subcategoryId } = useParams();
  const navigate = useNavigate();

  const {
    data: subcategoryData,
    isLoading: isSubLoading,
    isFetching,
    refetch,
    error,
  } = useGetSubcategoryByIdQuery(subcategoryId);

  const {
    data: allSubcategoriesData,
    isLoading: isAllLoading,
  } = useGetAllSubcategoriesQuery();

  const [categoryId, setCategoryId] = useState(null);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState(subcategoryId);

  useEffect(() => {
    if (subcategoryId) {
      refetch();
      setSelectedSubcategoryId(subcategoryId);
    }
  }, [subcategoryId, refetch]);

  useEffect(() => {
    if (subcategoryData?.subcategory?.category?._id) {
      setCategoryId(subcategoryData.subcategory.category._id);
    } else if (allSubcategoriesData?.subcategories?.length > 0) {
      const fallback = allSubcategoriesData.subcategories.find(
        (s) => s._id === subcategoryId
      );
      if (fallback?.categoryId) {
        setCategoryId(fallback.categoryId);
      }
    }
  }, [subcategoryData, allSubcategoriesData, subcategoryId]);

  const relatedSubcategories = useMemo(() => {
    return allSubcategoriesData?.subcategories?.filter(
      (s) => s.categoryId === categoryId
    ) || [];
  }, [allSubcategoriesData, categoryId]);

  const selectedSubcategory = useMemo(() => {
    return allSubcategoriesData?.subcategories?.find(
      (s) => s._id === selectedSubcategoryId
    ) || subcategoryData?.subcategory;
  }, [allSubcategoriesData, selectedSubcategoryId, subcategoryData]);

  if (isSubLoading || isFetching || isAllLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (error || !selectedSubcategory) {
    return <div className="p-5 text-red-500">Subcategory not found.</div>;
  }

  return (
    <div className="pt-4 px-6">
      {/* 🔼 Subcategory Buttons */}
    <div className="flex flex-wrap gap-3 mb-6">
  {relatedSubcategories.map((sub) => (
   <button
  key={sub._id}
  onClick={() => navigate(`/select-category/${sub._id}`)}
  className={`px-4 py-2 rounded-md border font-semibold cursor-pointer ${
    sub._id === selectedSubcategoryId
      ? "bg-green-600 text-white"
      : "bg-gray-100 hover:bg-green-100 text-gray-800"
  }`}
>
  {sub.name}
</button>

  ))}
</div>


      {/* 🟢 Subcategory Title */}
      <h1 className="text-2xl font-bold text-blue-800 border-b pb-2 mb-4">
        {selectedSubcategory?.name || "Untitled"}
      </h1>

      {/* 📰 News/Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedSubcategory?.products?.length > 0 ? (
          selectedSubcategory.products.map((product) => (
            <div
              key={product._id}
              className="border p-4 rounded-md shadow hover:shadow-md"
            >
              <img
                src={product.image}
                alt="Product"
                className="h-40 w-full object-cover mb-2 rounded-md"
              />
              <h2 className="text-lg font-semibold">{product.MainHeadline}</h2>
              <p className="text-gray-600 text-sm">{product.Subheadline}</p>
              <div
                className="text-sm mt-2 text-justify text-gray-700"
                dangerouslySetInnerHTML={{ __html: product.Description }}
              />
            </div>
          ))
        ) : (
          <p className="text-gray-500">No news or products available.</p>
        )}
      </div>
    </div>
  );
};

export default SelectSubjectPage;
