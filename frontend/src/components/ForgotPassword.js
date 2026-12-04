
import React, { useState } from "react";
import API from "../api";
import "./ForgotPassword.css";

function ForgotPassword({ onBack }) {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage("");

        try {
            const response = await API.post("forgot-password/", {
                email: email
            });

            setIsSuccess(true);
            setMessage(
                response.data.message || "Password reset link sent successfully!"
            );
        } catch (error) {
            setIsSuccess(false);
            setMessage(
                JSON.stringify(
                    error.response?.data || "Unable to connect to the server."
                )
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="forgot-page">
            <div className="forgot-card">

                <h1>Forgot Password?</h1>

                <p>
                    Enter your registered email address.
                    We will send you a password reset link.
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your registered email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={isLoading}>
                        {isLoading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                {message && (
                    <div className={isSuccess ? "forgot-success" : "forgot-error"}>
                        {message}
                    </div>
                )}

                <button
                    type="button"
                    className="back-button"
                    onClick={onBack}
                >
                    Back to Sign In
                </button>

            </div>
        </div>
    );
}

export default ForgotPassword;
