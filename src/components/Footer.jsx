import React from "react";
import { FaInstagram, FaTwitter, FaYoutube, FaFacebook } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useGetAllSubcategoriesQuery } from "../Features/Categories/categoryApi";

const Footer = () => {
  const { data: subcategoryData } = useGetAllSubcategoriesQuery();

  const navOptions = ["Home", "About", "Categories", "Contact", "Saved News", "Trending"];
  const navLinks = {
    Home: "/home",
    About: "/about",
    Categories: "/categories",
    Contact: "/contact",
    "Saved News": "/saved-news",
    Trending: "/blogs",
  };

  const approvedProducts = subcategoryData?.subcategories
    ?.flatMap((sub) => sub.products || [])
    .filter((product) => product.status === "approved")
    .slice(0, 5); // Show top 5 only for design

  return (
    <div className="bg-blue-950 font-marathi text-white capitalize py-6 mt-4">
      {/* Desktop Footer */}
      <div className="hidden sm:block sm:mx-16 mx-5">
        <h1 className="font-rafgins text-xl sm:text-4xl sm:mt-10 text-center mb-4">
          Trusted. Timely. Local – Your True
        </h1>
        <h1 className="font-rafgins text-2xl sm:text-4xl text-center mb-6">
          Source for Marathi News.
        </h1>

        <div className="grid grid-cols-3 gap-8 font-dm pb-4 mb-5 border-b">
          {/* Address & Latest News */}
          <div className="space-y-4">
            <h1 className="text-xl underline text-red-700">Address</h1>
            <p className="text-gray-300 font-medium">
              Golden City Center <br /> Chhatrapati Sambhajinagar,
            </p>
            <Link to="/categories">
            <h1 className="text-xl underline text-red-700 ">Latest News</h1>
            </Link>
          </div>

          {/* Quick Links */}
          <div className="space-y-4 text-left ml-36">
            <h1 className="text-xl underline text-red-700">Quick Links</h1>
            <ul className="space-y-1 text-gray-300 font-medium text-left">
              {navOptions.map((option, index) => (
                <li key={index}>
                  <Link to={navLinks[option]} className="hover:underline">
                    {option}
                  </Link>
                </li>
              ))}
            </ul> 
          </div>

          {/* Contact Info */}
        <div className="w-full flex justify-end pr-8">
  <div className="text-left space-y-4">
    <h1 className="text-xs md:text-xl underline text-red-700">Email</h1>
    <a
      href="mailto:shubhprabhat@gmail.com"
      className="text-gray-300 font-medium hover:underline"
    >
      shubhprabhat@gmail.com
    </a>
    <h1 className="text-xl underline text-red-700">Contact</h1>
    <a
      href="tel:8956457852"
      className="text-gray-300 font-medium hover:underline"
    >
      8956457852
    </a>
  </div>
</div>

        </div>

        {/* Bottom bar */}
      <div className="w-full bg-blue-950 py-4 px-6 text-white">
  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
    
    {/* Left Section */}
    <h1 className="text-sm md:text-base">@2025 All Rights Reserved</h1>

    {/* Center Icons */}
    <div className="flex justify-center space-x-4">
      {[FaInstagram, FaTwitter, FaYoutube, FaFacebook].map((Icon, i) => (
        <a key={i} href="#" className="text-xl hover:text-red-500 transition">
          <Icon />
        </a>
      ))}
    </div>

    {/* Right Section */}
    <div className="flex items-center space-x-2">
      <h2 className="text-sm md:text-base">Developed By</h2>
      <a href="https://techsuryaitsolution.com/">
        <img
          src="./../tech_surya_logo-removebg-preview 6.png"
          alt="Tech Surya"
          className="h-14"
        />
      </a>
    </div>
  </div>
</div>
</div>

      {/* Mobile Footer */}
      <div className="block sm:hidden px-5 mx-3">
        <h1 className="text-xl text-center mb-3">
          Trusted. Timely. Local – Your<br />
          True Source for Marathi News.
        </h1>
        <div className="space-y-4 font-dm text-sm">
          <div>
            <h1 className="text-xl font-semibold text-red-700 underline">Email</h1>
            <a
              href="mailto:shubhprabhat@gmail.com"
              className="text-gray-300 hover:underline"
            >
              shubhprabhat@gmail.com
            </a>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-red-700 underline">Contact</h1>
            <a href="tel:8956457852" className="text-gray-300 hover:underline">
              8956457852
            </a>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-red-700 underline">Address</h1>
            <p className="text-gray-300">
              Golden City Center <br /> Chhatrapati Sambhajinagar,
            </p>
          </div>
          <Link to="/categories">
          <div>
            <h1 className="text-xl font-semibold text-red-700 underline mt-8">Latest News</h1>
          </div>
          </Link>
            {/* Quick Links */}
          <div className="space-y-4 text-left">
            <h1 className="text-xl underline text-red-700">Quick Links</h1>
            <ul className="space-y-1 text-gray-300 font-medium">
              {navOptions.map((option, index) => (
                <li key={index}>
                  <Link to={navLinks[option]} className="hover:underline">
                    {option}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Socials */}
        <div className="flex justify-center space-x-6 border-b pb-4 mt-6">
          {[FaInstagram, FaTwitter, FaYoutube, FaFacebook].map((Icon, i) => (
            <a key={i} href="#" className="text-xl">
              <Icon />
            </a>
          ))}
        </div>

        {/* Bottom */}
        <div className="flex flex-col my-3 text-lg">
          <p>@2025 All Rights Reserved</p>
          <div className="flex items-center mt-1">
            <p className="mr-2">Developed by</p>
            <a href="https://techsuryaitsolution.com/">
              <img
                src="./../tech_surya_logo-removebg-preview 6.png"
                alt="logo"
                className="h-6"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
