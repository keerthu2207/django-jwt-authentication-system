
import React, { useState } from "react";
import API from "../api";
import "./Signup.css";

function Signup() {
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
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
            const data = { ...formData };

            if (!data.date_of_birth) {
                delete data.date_of_birth;
            }

            const response = await API.post("signup/", data);

            setIsSuccess(true);
            setMessage(response.data.message || "Account created successfully!");

            setFormData({
                full_name: "",
                email: "",
                phone: "",
                date_of_birth: "",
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
        <div className="signup-page">
            <div className="signup-card">

                <div className="signup-header">
                    <h1>Create Account</h1>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="full_name"
                            placeholder="Enter your full name"
                            value={formData.full_name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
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

                    <div className="form-group">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Enter your phone number"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Date of Birth</label>
                        <input
                            type="date"
                            name="date_of_birth"
                            value={formData.date_of_birth}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <div className="password-field">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                minLength="8"
                                required
                            />

                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        <small>Use at least 8 characters.</small>
                    </div>

                    <button
                        type="submit"
                        className="signup-button"
                        disabled={isLoading}
                    >
                        {isLoading ? "Creating Account..." : "Create Account"}
                    </button>

                    {message && (
                        <div className={isSuccess ? "success-message" : "error-message"}>
                            {message}
                        </div>
                    )}

                </form>
            </div>
        </div>
    );
}

export default Signup;
