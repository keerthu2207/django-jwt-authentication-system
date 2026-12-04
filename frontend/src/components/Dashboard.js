
import React, { useEffect, useState } from "react";
import API from "../api";
import "./Dashboard.css";

function Dashboard({ user, onLogout }) {

    const [profile, setProfile] = useState({
        full_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "",
        address: "",
        city: ""
    });

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const accessToken = sessionStorage.getItem("accessToken");

    // Load profile from Django
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("profile/", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });

                setProfile({
                    ...response.data,
                    date_of_birth: response.data.date_of_birth || ""
                });

            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    "Unable to load profile."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile({
            ...profile,
            [name]: value
        });
    };

    // Save profile changes
    
const handleSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
        // Send updated profile data to Django
        await API.patch(
            "profile/",
            profile,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        );

        // Fetch the latest profile data from Django
        const response = await API.get(
            "profile/",
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        );

        // Update React state with the latest database values
        setProfile({
            ...response.data,
            date_of_birth: response.data.date_of_birth || ""
        });

        setIsEditing(false);
        setMessage("Profile updated successfully.");

    } catch (err) {
        console.error("Profile update error:", err.response?.data || err);

        setError(
            err.response?.data?.detail ||
            "Unable to update profile."
        );
    }
};


    // Deactivate account
    const handleDeactivate = async () => {

        const confirmed = window.confirm(
            "Are you sure you want to deactivate your account? You will not be able to sign in again."
        );

        if (!confirmed) return;

        try {
            const refreshToken = sessionStorage.getItem("refreshToken");

            await API.post(
                "deactivate-account/",
                { refresh: refreshToken },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );

            alert("Your account has been deactivated.");
            onLogout();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to deactivate account."
            );
        }
    };

    if (isLoading) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="dashboard-page">

            <nav className="dashboard-navbar">
                <button onClick={onLogout}>
                    Logout
                </button>
            </nav>

            <div className="dashboard-content">

                <h1>
                    Welcome, {profile.full_name || user?.full_name || "User"}!
                </h1>

                <p>
                    You have successfully signed in to your account.
                </p>

                {message && <p>{message}</p>}
                {error && <p>{error}</p>}

                <div className="dashboard-cards">

                    <div className="dashboard-card">

                        <h3>My Profile</h3>
                        <p>Account information.</p>

                        {!isEditing ? (
                            <>
                                <p><strong>Full Name:</strong> {profile.full_name}</p>
                                <p><strong>Email:</strong> {profile.email}</p>
                                <p><strong>Phone:</strong> {profile.phone}</p>
                                <p><strong>Date of Birth:</strong> {profile.date_of_birth || "Not provided"}</p>
                                <p><strong>Gender:</strong> {profile.gender || "Not provided"}</p>
                                <p><strong>Address:</strong> {profile.address || "Not provided"}</p>
                                <p><strong>City:</strong> {profile.city || "Not provided"}</p>

                                <button onClick={() => setIsEditing(true)}>
                                    Edit Profile
                                </button>
                            </>
                        ) : (
                            <form onSubmit={handleSave}>

                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={profile.full_name}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profile.email}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Phone</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Date of Birth</label>
                                <input
                                    type="date"
                                    name="date_of_birth"
                                    value={profile.date_of_birth}
                                    onChange={handleChange}
                                />

                                <label>Gender</label>
                                <select
                                    name="gender"
                                    value={profile.gender}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                    <option value="Prefer not to say">Prefer not to say</option>
                                </select>

                                <label>Address</label>
                                <textarea
                                    name="address"
                                    value={profile.address}
                                    onChange={handleChange}
                                />

                                <label>City</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={profile.city}
                                    onChange={handleChange}
                                />

                                <button type="submit">
                                    Save Changes
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsEditing(false)}
                                >
                                    Cancel
                                </button>

                            </form>
                        )}

                    </div>

                    <div className="dashboard-card">
                        <h3>Account Security</h3>
                        <p>Manage your account.</p>

                        <button onClick={handleDeactivate}>
                            Deactivate Account
                        </button>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;
