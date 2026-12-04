
import React, { useState } from "react";
import API from "../api";
import "./Signin.css";

function Signin({ onForgot, onLogin }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsLoading(true);

        try {
            const response = await API.post("signin/", formData);

            // Temporary storage for this learning project
            sessionStorage.setItem("accessToken", response.data.access);
            sessionStorage.setItem("refreshToken", response.data.refresh);

            setIsSuccess(true);
            setMessage("Signin successful! Welcome, " + response.data.user.full_name);
            onLogin(response.data.user);

            setFormData({
                email: "",
                password: ""
            });

        } catch (error) {
            setIsSuccess(false);

            const errors = error.response?.data;

            setMessage(
                errors
                    ? JSON.stringify(errors)
                    : "Unable to connect to the server."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="signin-page">
            <div className="signin-card">

                <div className="signin-header">
                    <h1>Welcome Back!</h1>
                    <p>Sign in to continue to your account.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="signin-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="signin-group">
                        <label>Password</label>

                        <div className="signin-password">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="signin-button"
                        disabled={isLoading}
                    >
                        {isLoading ? "Signing In..." : "Sign In"}
                    </button>


                    <div className="forgot-link-container">
                    <button
                        type="button"
                        className="forgot-link"
                        onClick={onForgot}
                    >
                    Forgot Password?
                    </button>
                    </div>

                    {message && (
                        <div className={isSuccess ? "signin-success" : "signin-error"}>
                            {message}
                        </div>
                    )}
                

                </form>
                
            </div>
        </div>
    );
}

export default Signin;
