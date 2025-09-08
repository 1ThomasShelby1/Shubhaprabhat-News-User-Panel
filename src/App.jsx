import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Layout from "./Layout";
import AboutPage from "./pages/AboutPage";
import CategoriesPage from "./pages/CategoriesPage";
import ContactPage from "./pages/ContactPage";
import SavedNews from "./pages/SavedNews";
import BlogsPage from "./pages/BlogsPage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ReadNews from "./components/home/ReadNews";
import Read from "./components/home/Read";
import Reader from "./components/home/Reader";
import SelectFavSubject from "./components/home/SelectFavSubject";
import Epaper from "./components/home/Epaper";
import ScrollToTop from "./components/home/ScrollToTop";
import SelectSubjectPage from "./components/home/SelectedCategory";
import SelectSubNav from "./components/home/SelectSubNav";
import ReadNewss from "./components/home/ReadNewss";
import ProtectedRoute from "./ProtectedRoute"

const App = () => {
  const location = useLocation();
  const hideHeaderFooter =
    location.pathname === "/" || location.pathname === "/signup";

  return (
    <>
      {/* Scroll Restoration Component - place outside Routes */}
      <ScrollToTop />

      {!hideHeaderFooter && <Navbar />}

      <Routes>
  <Route path="/" element={<SignIn />} />
  <Route path="/signin" element={<SignIn />} />
  <Route path="/signup" element={<SignUp />} />

  {/* Protected Routes */}
  <Route path="/home" element={<ProtectedRoute><Layout /></ProtectedRoute>} />
  <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />
  <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
  <Route path="/contact" element={<ProtectedRoute><ContactPage /></ProtectedRoute>} />
  <Route path="/saved-news" element={<ProtectedRoute><SavedNews /></ProtectedRoute>} />
  <Route path="/blogs" element={<ProtectedRoute><BlogsPage /></ProtectedRoute>} />
  <Route path="/home/read-news/:id" element={<ProtectedRoute><ReadNews /></ProtectedRoute>} />
  <Route path="/home/read/:id" element={<ProtectedRoute><Read /></ProtectedRoute>} />
  <Route path="/home/reader/:id" element={<ProtectedRoute><Reader /></ProtectedRoute>} />
   <Route path="/home/readnewss/:id" element={<ProtectedRoute><ReadNewss /></ProtectedRoute>} />
  <Route path="/select-subject/:serviceId" element={<ProtectedRoute><SelectFavSubject /></ProtectedRoute>} />
  <Route path="/Epaper" element={<ProtectedRoute><Epaper /></ProtectedRoute>} />
  <Route path="/select-category/:subcategoryId" element={<ProtectedRoute><SelectSubjectPage /></ProtectedRoute>} />
  
</Routes>

      {!hideHeaderFooter && <Footer />}
    </>
  );
};

export default App;
