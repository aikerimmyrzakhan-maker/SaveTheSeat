"use client";

import { useEffect, useState } from "react";

type Health = {
  status: string;
  database: string;
};

export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("http://localhost:8000/health")                       // the URL of your health endpoint
      .then((res) => res.json())
      .then((data) => setHealth(data))  // store the data
      .catch((err) => setError(String(err)));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">SaveTheSeat</h1>
      {error && <p className="text-red-600">Error: {error}</p>}
      {health ? (
        <p>API: {health.status} · Database: {health.database}</p>
      ) : (
        <p>Loading…</p>
      )}
    </main>
  );
}
