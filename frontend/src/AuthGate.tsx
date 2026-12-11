import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import {
onAuthStateChanged,
signInWithPopup,
signOut,
} from "firebase/auth";

import { auth, googleProvider } from "./config/firebase";
import App from "./App";
import EmergencyRequest from "./EmergencyRequest";
import MyRequests from "./MyRequests";

export default function AuthGate() {
const [user, setUser] = useState<User | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [showProfile, setShowProfile] = useState(false);

useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
    setLoading(false);
    });

    return unsubscribe;
}, []);

async function handleGoogleLogin() {
    try {
    setError("");
    await signInWithPopup(auth, googleProvider);
    } catch (err) {
    console.error(err);
    setError("Google sign-in failed. Please try again.");
    }
}

async function handleLogout() {
    await signOut(auth);
    setShowProfile(false);
}

if (loading) {
    return <div className="auth-screen">Loading HemoLink...</div>;
}

if (!user) {
    return (
    <div className="auth-screen">
        <div className="auth-card">
        <div className="auth-logo">✚</div>
        <h1>HemoLink</h1>
        <p>When it matters.</p>

        <h2>Welcome</h2>
        <p>Sign in to continue to your account.</p>

        <button
            className="google-login"
            onClick={handleGoogleLogin}
        >
            <span>G</span>
            Continue with Google
        </button>

        {error && <p className="auth-error">{error}</p>}

        <small>
            By continuing, you agree to use HemoLink responsibly.
        </small>
        </div>
    </div>
    );
}

return (
    <>
    <App />
    <EmergencyRequest user={user} />
    <MyRequests user={user} />

    <div className="profile-control">
        <button
        className="profile-trigger"
        onClick={() => setShowProfile(!showProfile)}
        >
        {user.photoURL ? (
            <img src={user.photoURL} alt="Profile" />
        ) : (
            <span>{user.displayName?.[0] ?? "U"}</span>
        )}
        </button>

        {showProfile && (
        <div className="profile-card">
            <div className="profile-heading">
            <h3>Your Profile</h3>
            <button onClick={() => setShowProfile(false)}>
                ✕
            </button>
            </div>

            {user.photoURL && (
            <img
                className="profile-photo"
                src={user.photoURL}
                alt="Profile"
            />
            )}

            <h2>{user.displayName ?? "HemoLink User"}</h2>
            <p>{user.email}</p>

            <div className="profile-detail">
            <span>Account status</span>
            <strong>Authenticated</strong>
            </div>

            <div className="profile-detail">
            <span>Email verified</span>
            <strong>{user.emailVerified ? "Yes" : "No"}</strong>
            </div>

            <div className="profile-detail">
            <span>Account created</span>
            <strong>
                {user.metadata.creationTime
                ? new Date(user.metadata.creationTime).toLocaleDateString()
                : "Unavailable"}
            </strong>
            </div>

            <button className="logout-button" onClick={handleLogout}>
            Sign out
            </button>
        </div>
        )}
    </div>
    </>
);
}