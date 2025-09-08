import React, { useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetAllSubcategoriesQuery,
  useGetSubcategoryByIdQuery,
} from "../../Features/Categories/categoryApi";

export default function SelectCategoryPage() {
  const { subcategoryId } = useParams();
  const navigate = useNavigate();

  // ✅ Fetch all subcategories
  const {
    data: allSubcategoriesData = {},
    isLoading: isAllLoading,
  } = useGetAllSubcategoriesQuery();

  console.log("om",allSubcategoriesData);
  

  const allSubcategories = allSubcategoriesData?.subcategories || [];

  // ✅ Fetch single subcategory by ID
  const {
    data: subcategoryData,
    isLoading: isSubLoading,
    error,
  } = useGetSubcategoryByIdQuery(subcategoryId);

  const selectedSub = subcategoryData?.subcategory;

  // ✅ Debugging
  useEffect(() => {
    console.log("📌 subcategoryId:", subcategoryId);
    console.log("📥 subcategoryData:", subcategoryData);
    console.log("📦 allSubcategories:", allSubcategories);
  }, [subcategoryId, subcategoryData, allSubcategories]);

  // ✅ Get categoryId of this subcategory
  const selectedCategoryId = useMemo(() => {
    return allSubcategories.find((sub) => sub._id === subcategoryId)?.categoryId;
  }, [subcategoryId, allSubcategories]);

  // ✅ Get all subcategories from same category
  const relatedSubcategories = useMemo(() => {
    return allSubcategories.filter(
      (sub) => sub.categoryId === selectedCategoryId
    );
  }, [allSubcategories, selectedCategoryId]);

  if (isAllLoading || isSubLoading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-6">
      {/* 🔘 Buttons for all subcategories under same category */}
      <div className="flex flex-wrap gap-3 mb-6">
        {relatedSubcategories.map((sub) => (
          <button
            key={sub._id}
            onClick={() => navigate(`/select-category/${sub._id}`)}
            className={`px-4 py-2 rounded-md border font-semibold ${
              sub._id === subcategoryId
                ? "bg-green-600 text-white"
                : "bg-gray-100 hover:bg-green-100 text-gray-800"
            }`}
          >
            {sub.name}
          </button>
        ))}
      </div>

      {/* ✅ Subcategory Name */}
      <h1 className="text-2xl font-bold text-green-600 border-b pb-2 mb-4">
        {selectedSub?.name || "Subcategory name not found"}
      </h1>

      {/* 📰 News Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedSub?.products?.map((product) => (
          <div
            key={product._id}
            className="border p-4 rounded-md shadow-sm hover:shadow-md"
          >
            <img
              src={product.image}
              alt="Product"
              className="h-40 w-full object-cover mb-2 rounded-md"
            />
            <h2 className="text-lg font-semibold">{product.MainHeadline}</h2>
            <p className="text-gray-600 text-sm mt-1">{product.Subheadline}</p>
            <div
              className="text-sm mt-2 text-justify text-gray-700"
              dangerouslySetInnerHTML={{ __html: product.Description }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
