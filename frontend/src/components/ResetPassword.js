
import React, { useState } from "react";
import API from "../api";
import "./ResetPassword.css";

function ResetPassword({ uid, token, onBack }) {

    const [formData, setFormData] = useState({
        new_password: "",
        confirm_password: ""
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
        setIsSuccess(false);

        if (formData.new_password !== formData.confirm_password) {
            setMessage("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await API.post("reset-password/", {
                uid: uid,
                token: token,
                new_password: formData.new_password,
                confirm_password: formData.confirm_password
            });

            setIsSuccess(true);
            setMessage(response.data.message || "Password reset successful!");

            setFormData({
                new_password: "",
                confirm_password: ""
            });

        } catch (error) {
            setIsSuccess(false);

            const errorData = error.response?.data;

            if (errorData) {
                const firstError = Object.values(errorData).flat()[0];
                setMessage(firstError || "Password reset failed.");
            } else {
                setMessage("Unable to connect to the server.");
            }

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="reset-page">
            <div className="reset-card">

                <h2>Reset Password</h2>
                <p>Enter your new password below.</p>

                <form onSubmit={handleSubmit}>

                    <label>New Password</label>
                    <input
                        type={showPassword ? "text" : "password"}
                        name="new_password"
                        value={formData.new_password}
                        onChange={handleChange}
                        placeholder="Enter new password"
                        minLength="8"
                        required
                    />

                    <label>Confirm Password</label>
                    <input
                        type={showPassword ? "text" : "password"}
                        name="confirm_password"
                        value={formData.confirm_password}
                        onChange={handleChange}
                        placeholder="Confirm new password"
                        minLength="8"
                        required
                    />

                    <label className="show-password">
                        <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={() => setShowPassword(!showPassword)}
                        />
                        Show Password
                    </label>

                    {message && (
                        <p className={isSuccess ? "reset-success" : "reset-error"}>
                            {message}
                        </p>
                    )}

                    <button type="submit" disabled={isLoading}>
                        {isLoading ? "Resetting..." : "Reset Password"}
                    </button>

                    {isSuccess && (
                        <button
                            type="button"
                            className="back-button"
                            onClick={onBack}
                        >
                            Back to Sign In
                        </button>
                    )}

                </form>
            </div>
        </div>
    );
}

export default ResetPassword;
