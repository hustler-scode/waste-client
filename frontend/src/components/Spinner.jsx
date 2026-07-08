// src/components/Spinner.jsx
import React from "react";

export default function Spinner() {
  return (
    <div className="flex justify-center items-center">
      <div className="w-6 h-6 border-4 border-t-transparent border-green-500 rounded-full animate-spin"></div>
    </div>
  );
}
