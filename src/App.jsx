
import React from "react";
import LoginWrapper from "../Auth/LoginWrapper";
import backgroundImage from "../src/assets/bg.jpg";
import { useAuth } from "../hook/AuthContext";
import MainHome from "../src/HRMSADMIN/Home/MainHome";
import GlobalLoader from "./components/GlobalLoader";

function App() {
  const { token, user, loading } = useAuth();
 


  // console.log("Token in App.jsx:", token);
  // console.log("User in App.jsx:", user);

  if (loading) {
    return <GlobalLoader fullScreen message="Loading your session..." />;
  }

  // Show Admin Home when logged in as Admin
  if (token && user?.RoleName === "Admin") {
    return <MainHome />;
  }
  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="min-h-screen w-full bg-black/50 backdrop-blur-sm">
        <LoginWrapper />
      </div>
    </div>
  );
}

export default App;

