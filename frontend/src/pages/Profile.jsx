// src/pages/Profile.jsx
import { useState } from "react";
import PersonalInfo from "../components/PersonalInfo";
import RegisterUser from "../components/RegisterUser";
import RegisteredUsers from "../components/RegisteredUsers";
import "../styles/Profile.css";

export default function Profile() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeSub, setActiveSub] = useState("personal");

  return (
    <div className="profile-page">


      <div className="tab-content">
        {activeSub === "personal" && <PersonalInfo />}
        {activeSub === "register" && <RegisterUser />}
        {activeSub === "list" && <RegisteredUsers />}
      </div>
    </div>
  );
}
