"use client";

import { useState } from "react";

export default function WeatherAdvisor({ cities }) {
  const [city, setCity] = useState(cities[0] || "");
  const [context, setContext] = useState("");
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
    <div className="w-full max-w-md rounded-[2rem] border border-gray-200/80 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 mb-1">🤖 AI Weather Advisor</h2>
      <p className="text-sm text-gray-500 mb-4">
        Personalized advice for your saved cities based on live weather.
      </p>

      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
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
        <label className="block text-sm font-medium text-gray-700 mb-1">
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
        className="w-full bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition disabled:opacity-50"
      >
        {loading ? "Generating advice..." : "Get AI advice"}
      </button>

      {error && (
        <div className="mt-4 border border-red-200 rounded-xl p-3 bg-red-50 text-red-600 text-sm">
          ❌ {error}
        </div>
      )}

      {advice && (
        <div className="mt-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{advice.city}</h3>
            <p className="text-sm text-gray-600 mt-1">{advice.summary}</p>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">Day rating</span>
              <span className="font-semibold text-slate-900">{advice.dayRating}/100</span>
            </div>
            <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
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
            <span className="font-semibold text-gray-700">👕 Clothing: </span>
            <span className="text-gray-600">{advice.clothingRecommendation}</span>
          </div>

          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Suggested activities</h4>
            {advice.activities.map((activity, i) => (
              <div key={i} className="mb-3 rounded-xl border border-gray-200 p-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-semibold text-slate-900">{activity.title}</h5>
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
                <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                <p className="text-xs text-gray-400 mt-1">{activity.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
