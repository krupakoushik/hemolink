import { useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import {
addDoc,
collection,
serverTimestamp,
} from "firebase/firestore";

import { db } from "./config/firebase";

type Props = {
user: User;
};

const bloodGroups = [
"A+", "A-", "B+", "B-",
"O+", "O-", "AB+", "AB-",
];

export default function EmergencyRequest({ user }: Props) {
const [open, setOpen] = useState(false);
const [bloodGroup, setBloodGroup] = useState("O+");
const [units, setUnits] = useState("2");
const [hospital, setHospital] = useState("");
const [location, setLocation] = useState("");
const [urgency, setUrgency] = useState("High");
const [contact, setContact] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [successId, setSuccessId] = useState("");

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccessId("");

    if (!hospital.trim() || !location.trim() || !contact.trim()) {
    setError("Please complete all required fields.");
    return;
    }

    setLoading(true);

    try {
    const doc = await addDoc(collection(db, "emergencyRequests"), {
        requesterId: user.uid,
        requesterEmail: user.email,
        requesterName: user.displayName ?? "HemoLink User",
        bloodGroup,
        units: Number(units),
        hospital: hospital.trim(),
        location: location.trim(),
        urgency,
        contact: contact.trim(),
        status: "Pending",
        demo: true,
        createdAt: serverTimestamp(),
    });

    setSuccessId(doc.id);
    setHospital("");
    setLocation("");
    setContact("");
    setUnits("2");
    } catch (err) {
    console.error("Request submission failed:", err);
    setError("Could not submit your request. Please try again.");
    } finally {
    setLoading(false);
    }
}

return (
    <>
    <button
        className="request-fab"
        onClick={() => setOpen(!open)}
    >
        {open ? "× Close" : "+ Emergency Request"}
    </button>

    {open && (
        <section className="request-panel">
        <div className="request-header">
            <div>
            <span className="request-eyebrow">HEMOLINK</span>
            <h2>Emergency blood request</h2>
            </div>
            <button onClick={() => setOpen(false)}>×</button>
        </div>

        <p className="request-description">
            Submit a request to test the coordination workflow.
        </p>

        {successId ? (
            <div className="request-success">
            <div className="success-icon">✓</div>
            <h3>Request submitted!</h3>
            <p>Your request has been saved.</p>
            <small>Request ID</small>
            <code>{successId}</code>
            <button
                className="request-submit"
                onClick={() => setSuccessId("")}
            >
                Create another request
            </button>
            </div>
        ) : (
            <form onSubmit={handleSubmit}>
            <label>Blood group</label>
            <div className="request-groups">
                {bloodGroups.map((group) => (
                <button
                    type="button"
                    key={group}
                    className={bloodGroup === group ? "active" : ""}
                    onClick={() => setBloodGroup(group)}
                >
                    {group}
                </button>
                ))}
            </div>

            <label htmlFor="request-units">Units required</label>
            <select
                id="request-units"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
            >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} units</option>
                ))}
            </select>

            <label htmlFor="request-hospital">Hospital / medical facility</label>
            <input
                id="request-hospital"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                placeholder="Enter hospital name"
                maxLength={120}
                required
            />

            <label htmlFor="request-location">Location</label>
            <input
                id="request-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Area, city"
                maxLength={160}
                required
            />

            <label htmlFor="request-contact">Contact number</label>
            <input
                id="request-contact"
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Contact number"
                maxLength={20}
                required
            />

            <label htmlFor="request-urgency">Urgency</label>
            <select
                id="request-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
            >
                <option>Critical</option>
                <option>High</option>
                <option>Normal</option>
            </select>

            {error && <p className="request-error">{error}</p>}

            <button
                className="request-submit"
                type="submit"
                disabled={loading}
            >
                {loading ? "Submitting..." : "Submit request"}
            </button>
            </form>
        )}

        </section>
    )}
    </>
);
}