import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { connectToDB } from "@/app/api/db";
import { getSession } from "@/authUtils";
import WeatherCard from "@/components/WeatherCard";
import WeatherAdvisor from "@/components/WeatherAdvisor";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.userId) {
    redirect("/login");
  }

  const { db } = await connectToDB();
  const user = await db.collection("users").findOne({
    _id: new ObjectId(session.userId),
  });

  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  const savedCities = await db
    .collection("cities")
    .find({ userId: new ObjectId(session.userId) })
    .toArray();

  const cities = {};
  for (const city of savedCities) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city.city)}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    cities[city.city] = await res.json();
  }

  return (
    <div className="flex flex-col items-center gap-6 py-10 px-4">
      <h1 className="text-4xl font-bold mb-2">📊 Dashboard</h1>

      <div className="flex items-center gap-3 mb-4">
        {user?.picture && (
          <img
            src={user.picture}
            alt="Profile"
            className="w-10 h-10 rounded-full"
          />
        )}
        <p className="text-gray-600">
          Signed in as{" "}
          <span className="font-semibold">{user?.name || session.email}</span>
        </p>
      </div>

      <p className="text-gray-500 mb-8">Your saved cities</p>

      {Object.keys(cities).length === 0 ? (
        <p className="text-gray-400">
          No saved cities yet. Add one from the Weather page.
        </p>
      ) : (
        Object.values(cities).map((city, index) => (
          <WeatherCard key={index} weather={city} isDashboard={true} />
        ))
      )}

      {savedCities.length > 0 && (
        <div className="mt-10">
          <WeatherAdvisor cities={savedCities.map((c) => c.city)} />
        </div>
      )}
    </div>
  );
}