// src/utils/toast.js
import { toast as hotToast } from "react-hot-toast";

const toast = {
  success: (msg) =>
    hotToast.success(msg, {
      style: {
        background: "rgba(30, 32, 40, 0.95)",
        color: "#f3f4f6",
        border: "1px solid rgba(52, 211, 153, 0.4)",
        borderRadius: "12px",
        backdropFilter: "blur(12px)",
        fontFamily: "Poppins, sans-serif",
        fontSize: "0.875rem",
      },
      iconTheme: { primary: "#34d399", secondary: "#fff" },
    }),

  error: (msg) =>
    hotToast.error(msg, {
      style: {
        background: "rgba(30, 32, 40, 0.95)",
        color: "#f3f4f6",
        border: "1px solid rgba(239, 68, 68, 0.4)",
        borderRadius: "12px",
        backdropFilter: "blur(12px)",
        fontFamily: "Poppins, sans-serif",
        fontSize: "0.875rem",
      },
      iconTheme: { primary: "#ef4444", secondary: "#fff" },
    }),

  loading: (msg) =>
    hotToast.loading(msg, {
      style: {
        background: "rgba(30, 32, 40, 0.95)",
        color: "#f3f4f6",
        border: "1px solid rgba(59, 130, 246, 0.4)",
        borderRadius: "12px",
        backdropFilter: "blur(12px)",
        fontFamily: "Poppins, sans-serif",
        fontSize: "0.875rem",
      },
    }),

  dismiss: hotToast.dismiss,
};

export default toast;
