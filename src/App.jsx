
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WebsiteSettings from "./components/WebsiteSettings";
import FloatingContact from "./components/FloatingContact";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Testimonials from "./pages/Testimonials";
import FAQs from "./pages/FAQs";
import Taxis from "./pages/Taxis";
import WhyChooseUs from "./pages/WhyChooseUs";

import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import ServicesPage from "./pages/ServicesPage";
import TaxisPage from "./pages/TaxisPage";
import TaxiDetailsPage from "./pages/TaxiDetailsPage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";
import OurRoutespage from "./pages/OurRoutespage";
import RouteDetails from "./pages/RouteDetails";
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ScrollToTop from "./ScrollToTop";

import "./App.css";

function Booking() {
  return (
    <div className="container py-5">
      <h1>Book a Taxi</h1>
    </div>
  );
}

function WebsiteLayout() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/services" element={<ServicesPage />} />

        <Route
          path="/services/:id"
          element={<ServiceDetailsPage />}
        />
        <Route path="/our-routes" element={<OurRoutespage />} />

        <Route path="/taxi" element={<TaxisPage />} />

        <Route path="/taxis/:id" element={<TaxiDetailsPage />} />

        <Route path="/booking" element={<Booking />} />

        <Route path="/contact" element={<ContactPage />} />

        <Route path="/about" element={<AboutPage />} />
        <Route path="/routes/:slug" element={<RouteDetails />} />
      </Routes>

      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
 <ScrollToTop />
      {/* Dynamic Website Name and Favicon */}
      <WebsiteSettings />
      <FloatingContact />

      <Routes>

        {/* Admin Pages */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* Main Website Pages */}
        <Route
          path="/*"
          element={<WebsiteLayout />}
        />

      </Routes>

    </BrowserRouter>
  );
}
