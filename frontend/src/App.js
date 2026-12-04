import React, { useState } from "react";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Dashboard from "./components/Dashboard";
import API from "./api";

import "./App.css";

function App() {

    const pathParts = window.location.pathname.split("/").filter(Boolean);

    const isResetPage = pathParts[0] === "reset-password";

    const uid = isResetPage ? pathParts[1] : "";
    const token = isResetPage ? pathParts[2] : "";

    const [currentPage, setCurrentPage] = useState(
        isResetPage ? "reset" : "signup"
    );
    const [user, setUser] = useState(null);

    const goToSignin = () => {
        window.history.replaceState({}, "", "/");
        setCurrentPage("signin");
    };
    const handleLogin = (userData) => {
    setUser(userData);
    setCurrentPage("dashboard");
};
    const handleLogout = async () => {
    const refreshToken = sessionStorage.getItem("refreshToken");

    try {
        if (refreshToken) {
            await API.post("logout/", {
                refresh: refreshToken
            });
        }
    } catch (error) {
        console.error("Logout error:", error);
    } finally {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("refreshToken");

        setUser(null);
        setCurrentPage("signin");
    }
};
    return (
        <div>
            {currentPage !== "forgot" && currentPage !== "reset" && currentPage !== "dashboard" && (
                <nav className="auth-navbar">
                    <div className="auth-logo"></div>

                    <div className="auth-nav-buttons">
                        <button
                            className={currentPage === "signup" ? "nav-btn active" : "nav-btn"}
                            onClick={() => setCurrentPage("signup")}
                        >
                            Sign Up
                        </button>

                        <button
                            className={currentPage === "signin" ? "nav-btn active" : "nav-btn"}
                            onClick={() => setCurrentPage("signin")}
                        >
                            Sign In
                        </button>
                    </div>
                </nav>
            )}

            {currentPage === "signup" && <Signup />}

            {currentPage === "signin" && (
                <Signin onForgot={() => setCurrentPage("forgot")} onLogin={handleLogin} />
            )}

            {currentPage === "forgot" && (
                <ForgotPassword onBack={goToSignin} />
            )}

            {currentPage === "reset" && (
                <ResetPassword
                    uid={uid}
                    token={token}
                    onBack={goToSignin}
                />
            )}

            {currentPage === "dashboard" && (
            <Dashboard
              user={user}
              onLogout={handleLogout}/>
)}
        </div>
    );
}

export default App;
