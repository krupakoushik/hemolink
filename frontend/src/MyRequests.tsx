import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import {
collection,
onSnapshot,
query,
where,
} from "firebase/firestore";

import { db } from "./config/firebase";

type Props = {
user: User;
};

type BloodRequest = {
id: string;
bloodGroup: string;
units: number;
hospital: string;
location: string;
urgency: string;
status: string;
createdAt?: {
    toDate: () => Date;
} | null;
};

export default function MyRequests({ user }: Props) {
const [open, setOpen] = useState(false);
const [requests, setRequests] = useState<BloodRequest[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
    const requestsQuery = query(
    collection(db, "emergencyRequests"),
    where("requesterId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
    requestsQuery,
    (snapshot) => {
        const records = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
        })) as BloodRequest[];

        records.sort((a, b) => {
        const dateA = a.createdAt?.toDate().getTime() ?? 0;
        const dateB = b.createdAt?.toDate().getTime() ?? 0;
        return dateB - dateA;
        });

        setRequests(records);
        setLoading(false);
        setError("");
    },
    (err) => {
        console.error(err);
        setError("Unable to load your requests.");
        setLoading(false);
    }
    );

    return unsubscribe;
}, [user.uid]);

return (
    <div className="my-requests">
    <button
        className="my-requests-trigger"
        onClick={() => setOpen(!open)}
    >
        <span>▤</span> My Requests
        <span className="request-count">{requests.length}</span>
    </button>

    {open && (
        <section className="my-requests-panel">
        <div className="my-requests-heading">
            <div>
            <span className="request-eyebrow">HEMOLINK</span>
            <h2>My Requests</h2>
            </div>

            <button onClick={() => setOpen(false)}>×</button>
        </div>

        {loading && <p>Loading your requests...</p>}

        {error && <p className="request-error">{error}</p>}

        {!loading && !error && requests.length === 0 && (
            <div className="requests-empty">
            <span>🩸</span>
            <h3>No requests yet</h3>
            <p>Your submitted requests will appear here.</p>
            </div>
        )}

        {!loading && requests.map((request) => (
            <article className="my-request-card" key={request.id}>
            <div className="my-request-top">
                <strong>{request.bloodGroup}</strong>
                <span className={`request-status ${request.status.toLowerCase()}`}>
                {request.status}
                </span>
            </div>

            <h3>{request.hospital}</h3>
            <p>{request.location}</p>

            <div className="my-request-details">
                <span>{request.units} units required</span>
                <span>{request.urgency} urgency</span>
            </div>

            <small>
                {request.createdAt
                ? request.createdAt.toDate().toLocaleString()
                : "Date pending"}
            </small>

            <small className="request-id">
                ID: {request.id}
            </small>
            </article>
        ))}
        </section>
    )}
    </div>
);
}