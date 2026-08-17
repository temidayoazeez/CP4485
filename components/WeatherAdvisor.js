"use client";

import { useState, useEffect } from "react";

export default function WeatherAdvisor({ cities }) {
  const [isOpen, setIsOpen] = useState(false);
  const [city, setCity] = useState(cities[0] || "");
  const [context, setContext] = useState("");
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const closeModal = () => {
    setIsOpen(false);
    setAdvice(null);
    setError(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const ratingColor = (score) =>
    score >= 70 ? "bg-green-500" : score >= 40 ? "bg-yellow-500" : "bg-red-500";

  const handleClick = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    setAdvice(null);
    try {
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, context }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to get AI advice");
      }
      setAdvice(data);
    } catch (err) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 px-5 py-3 text-white font-semibold shadow-2xl shadow-blue-900/40 transition hover:from-blue-500 hover:to-blue-700 active:scale-95"
        aria-label="Open AI Weather Advisor"
      >
        <span className="text-xl leading-none">🤖</span>
        <span>AI Advisor</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-end bg-slate-900/40 p-4 backdrop-blur-sm sm:p-6"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Weather Advisor"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-900/30 ring-1 ring-slate-900/5"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4 text-white">
              <div>
                <h2 className="text-lg font-bold leading-tight">
                  🤖 AI Weather Advisor
                </h2>
                <p className="text-xs text-blue-100">
                  Personalized advice for your saved cities
                </p>
              </div>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="rounded-full bg-white/10 p-2 leading-none transition hover:bg-white/25"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              <div className="mb-3">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Context (optional)
                </label>
                <input
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="e.g. planning an outdoor run tonight"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
                />
              </div>

              <button
                onClick={handleClick}
                disabled={loading || !city}
                className="w-full rounded-xl bg-blue-500 py-3 font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? "Generating advice..." : "Get AI advice"}
              </button>

              {error && (
                <div className="mt-4 border border-red-200 rounded-xl p-3 bg-red-50 text-red-600 text-sm">
                  ❌ {error}
                </div>
              )}

              {loading && (
                <div className="mt-6 flex flex-col items-center gap-2 py-6 text-gray-400">
                  <span className="text-3xl animate-bounce">🤖</span>
                  <p className="text-sm">Checking the skies in {city}...</p>
                </div>
              )}

              {advice && !loading && (
                <div className="mt-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {advice.city}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">{advice.summary}</p>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">Day rating</span>
                      <span className="font-semibold text-slate-900">
                        {advice.dayRating}/100
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full ${ratingColor(advice.dayRating)}`}
                        style={{ width: `${advice.dayRating}%` }}
                      />
                    </div>
                  </div>

                  {advice.weatherAlert && (
                    <div className="border border-amber-200 rounded-xl p-3 bg-amber-50 text-amber-800 text-sm">
                      ⚠️ {advice.weatherAlert}
                    </div>
                  )}

                  <div className="rounded-xl border border-gray-200 bg-slate-50 p-3 text-sm">
                    <span className="font-semibold text-gray-700">
                      👕 Clothing:{" "}
                    </span>
                    <span className="text-gray-600">
                      {advice.clothingRecommendation}
                    </span>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-gray-700">
                      Suggested activities
                    </h4>
                    {advice.activities.map((activity, i) => (
                      <div
                        key={i}
                        className="mb-3 rounded-xl border border-gray-200 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-slate-900">
                            {activity.title}
                          </h5>
                          <span
                            className={`text-xs font-bold px-2 py-1 rounded-full ${
                              activity.suitabilityScore >= 70
                                ? "bg-green-100 text-green-700"
                                : activity.suitabilityScore >= 40
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {activity.suitabilityScore}%
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-600">
                          {activity.description}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {activity.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}