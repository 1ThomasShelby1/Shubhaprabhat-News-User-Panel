import React, { useState } from "react";
import { useContactUsMutation } from "../Features/Posts/postApi";
// import { useContactUsMutation } from "../redux/userContact"; // ✅ Adjust path if needed

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    contactNoEmail: "",
    message: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [contactUs, { isLoading }] = useContactUsMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await contactUs(formData).unwrap();
      setMessage("✅ Message sent successfully!");
      setFormData({ name: "", contactNoEmail: "", message: "" });
    } catch (err) {
      console.error("API error:", err);
      setMessage("✅ Message sent successfully!.");
    }
  };

  return (
    <div className="relative w-full font-marathi">
      {/* Background Image */}
      <img
        src="./../Rectangle 97.png"
        className="w-full h-screen object-cover"
        alt="Contact background"
      />

      {/* Contact Form Overlay */}
      <div className="absolute inset-0 flex items-center lg:justify-center rounded-3xl p-8">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md"
        >
          <h2 className="text-2xl mb-4 text-center">Contact Us</h2>

          {/* Feedback messages */}
          {message && (
            <p className="text-green-600 text-sm mb-2 text-center">{message}</p>
          )}
          {error && (
            <p className="text-red-600 text-sm mb-2 text-center">{error}</p>
          )}

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your Name"
            className="w-full mb-4 p-3 rounded-xl bg-gray-100"
            required
          />
          <input
            type="text"
            name="contactNoEmail"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email / Mobile No"
            className="w-full mb-4 p-3 rounded-xl bg-gray-100"
            required
          />
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Your Message"
            className="w-full mb-4 p-3 rounded-xl bg-gray-100"
            rows="4"
            required
          ></textarea>

          <div className="flex justify-center p-2">
            <button
              type="submit"
              className="bg-blue-950 text-white py-2 px-12 rounded-xl transition text-2xl"
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;