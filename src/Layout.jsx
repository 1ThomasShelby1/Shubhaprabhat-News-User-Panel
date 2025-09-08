import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import BreakingNews from "./components/home/BreakingNews";
import ExploreNews from "./components/home/ExploreNews";
import FavSubjectNews from "./components/home/FavSubjectNews";
import LatestHeadline from "./components/home/LatestHeadline";
import TrendingNews from "./components/home/TrendingNews";
import WhyChooseUs from "./components/home/WhyChooseUs";
import Categories from "./components/home/Categories";
import SelectFavSubject from "./components/home/SelectFavSubject";
import Reporter from "./components/home/Reporter";

const Layout = () => {
  const location = useLocation();
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const favSubjectRef = useRef(null);

  useEffect(() => {
    if (location.state?.selectedCategoryId) {
      setSelectedCategoryId(location.state.selectedCategoryId);
      setTimeout(() => {
        favSubjectRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  }, [location.state]);

  return (
    <div>
      <BreakingNews />
      <ExploreNews />
     <Categories onSelectCategory={setSelectedCategoryId} autoSelectFirst={true} />
     
      <div ref={favSubjectRef}>
        <SelectFavSubject categoryId={selectedCategoryId} />
      </div>

      <FavSubjectNews />
      <LatestHeadline />
      <TrendingNews />
      <WhyChooseUs />
      <Reporter />
    </div>
  );
};

export default Layout;
