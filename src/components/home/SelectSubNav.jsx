// SelectCategoryPage.jsx
import { useParams } from "react-router-dom";
import { useGetSubcategoryByIdQuery } from "../../Features/Categories/categoryApi"; 

export default function SelectCategoryPage() {
  const { id } = useParams();
  const { data, isLoading } = useGetSubcategoryByIdQuery(id); // should return { name: "पुणे", products: [...] }

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-green-600 border-b pb-2 mb-4">
        {data?.name} {/* ✅ Subcategory name appears here */}
      </h1>

      {/* Show news/products of this subcategory here */}
    </div>
  );
}
