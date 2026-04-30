import axios from "axios";
import { base_url } from "../utils/url";
import GetButtons from "../components/common/ModalButtons";
// import modal from "../components/Modal"; // ← your modal component (the one with modal.show())

const api = axios.create({
  baseURL: base_url, // ← change to your intranet IP once
  timeout: 20000, // 20 seconds – good for slow intranet
});

// Optional: tiny loading indicator for every request
let activeRequests = 0;
let buttonCode = 0;
const showLoading = () => {
  // if (activeRequests === 0) {
  //   modal.show({
  //     header: "Please wait...",
  //     msg: "Communicating with server",
  //     status: "loading",
  //     footer: null,
  //   });
  // }
  activeRequests++;
};

const hideLoading = () => {
  activeRequests--;
  if (activeRequests === 0) modal.close();
};

// ──────────────────────────────────────────────────
// THIS IS THE MAGIC PART – handles every possible failure
// ──────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  showLoading();
  return config;
});

api.interceptors.response.use(
  (response) => {
    hideLoading();
    return response;
  },
  (error) => {
    hideLoading();

    // 1. No response at all (server down, cable unplugged, wrong IP, etc.)
    if (!error.response) {
      modal.show({
        header: "Server Error",
        msg: "Server is Not Responding...",
        status: "error",
        footer: <GetButtons btnCode={buttonCode} />,
      });
      return Promise.reject(error);
    }

    // 2. Request timeout
    if (error.code === "ECONNABORTED") {
      modal.show({
        header: "Request Timeout",
        msg: "The server is taking too long to respond.\nThis usually means the server is busy or overloaded.",
        status: "warning",
      });
      return Promise.reject(error);
    }

    // 3. Empty or weird response body
    const data = error.response.data;
    const status = error.response.status;

    let message = "Unknown error";

    console.log("meseee", data?.message);

    if (typeof data === "string" && data.trim() !== "") message = data;
    else if (data?.message) message = data.message;
    else if (data?.error) message = data.error;
    else if (status === 500) message = "Internal Server Error (500)";
    else if (status === 404) message = "Endpoint not found (404)";
    else if (status >= 500) message = `Server error (${status})`;

    modal.show({
      header: "Error",
      msg: message || "Something went wrong",
      status: "error",
      footer: <GetButtons btnCode={buttonCode} />,
    });

    return Promise.reject(error);
  }
);

export default api;
