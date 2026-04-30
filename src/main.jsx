import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// import ProductionRoutes from "./ProductionRoutes.jsx";
import App from "./App.jsx";
import { ErrorBoundary } from "react-error-boundary";
import Modal from "./components/common/PortableModal.jsx";
import LineLoading from "./animations/Material wave loading.json";
import Lottie from "lottie-react";

createRoot(document.getElementById("root")).render(
  <ErrorBoundary fallback={<p>App some thing went wrong</p>}>
    <Suspense
      fallback={
        <div className="w-screen h-screen grid place-content-center backdrop-blur-lg z-50">
          <Lottie animationData={LineLoading} loop={true} size={5} />
        </div>
      }
    >
      <App />
      <Modal />
    </Suspense>
  </ErrorBoundary>
);
{
  /* <ProductionRoutes />  */
}
