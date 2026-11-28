import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import StepGuard from "./components/StepGuard";
import Home from "./pages/Home";
import Occasion from "./pages/Occasion";
import Preferences from "./pages/Preferences";
import Recommendations from "./pages/Recommendations";
import CustomizeBox from "./pages/CustomizeBox";
import Cart from "./pages/Cart";
import OrderConfirmation from "./pages/OrderConfirmation";
import MyOrders from "./pages/MyOrders";

export default function App() {
  const { pathname } = useLocation();

  // إذا طلع من الرحلة (رجع عالـ Home أو My Orders) بنمسح المراحل الناقصة
  useEffect(() => {
    if (pathname === "/" || pathname === "/my-orders") {
      ["juba-occasion", "juba-preferences", "juba-box"].forEach((k) =>
        sessionStorage.removeItem(k),
      );
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/occasion" element={<Occasion />} />
          <Route
            path="/preferences"
            element={
              <StepGuard need="juba-occasion" redirect="/occasion">
                <Preferences />
              </StepGuard>
            }
          />
          <Route
            path="/recommendations"
            element={
              <StepGuard need="juba-preferences" redirect="/preferences">
                <Recommendations />
              </StepGuard>
            }
          />
          <Route
            path="/customize"
            element={
              <StepGuard need="juba-box" redirect="/recommendations">
                <CustomizeBox />
              </StepGuard>
            }
          />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/confirmation"
            element={
              <StepGuard need="juba-last-order" redirect="/">
                <OrderConfirmation />
              </StepGuard>
            }
          />
          <Route path="/my-orders" element={<MyOrders />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
