import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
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
import Play from "./pages/Play";
import GiftMessage from "./pages/GiftMessage";
import SharedBox from "./pages/SharedBox";
import { KEYS, removeStep } from "./utils/storage";

export default function App() {
  const { pathname } = useLocation();

  // إذا طلع من الرحلة (رجع عالـ Home أو My Orders) بنمسح المراحل الناقصة
  useEffect(() => {
    if (pathname === "/" || pathname === "/my-orders") {
      removeStep(KEYS.occasion, KEYS.preferences, KEYS.box);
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
              <StepGuard need={KEYS.occasion} redirect="/occasion">
                <Preferences />
              </StepGuard>
            }
          />
          <Route
            path="/recommendations"
            element={
              <StepGuard need={KEYS.preferences} redirect="/preferences">
                <Recommendations />
              </StepGuard>
            }
          />
          <Route
            path="/customize"
            element={
              <StepGuard need={KEYS.box} redirect="/recommendations">
                <CustomizeBox />
              </StepGuard>
            }
          />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/confirmation"
            element={
              <StepGuard need={KEYS.lastOrder} redirect="/">
                <OrderConfirmation />
              </StepGuard>
            }
          />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/play" element={<Play />} />
          <Route path="/gift" element={<GiftMessage />} />
          <Route path="/box" element={<SharedBox />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
