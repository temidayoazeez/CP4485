import { redirect } from "next/navigation";
import { headers } from "next/headers";
import WeatherCard from "@/components/WeatherCard";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const response = await fetch(`${protocol}://${host}/api/dashboard`, {
    headers: {
      cookie: headersList.get("cookie") || "",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    redirect("/login");
  }

  const cities = await response.json();

  return (
    <div className="flex flex-col items-center gap-6 py-10 px-4">
      <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-4">
        Welcome back, {user.name || user.email}
      </p>
      <p className="text-sm text-gray-400 mb-8">
        Your saved cities are listed below
      </p>
      {Object.values(cities).length === 0 ? (
        <p className="text-gray-500">No saved cities yet. Add one from the Weather page.</p>
      ) : (
        Object.values(cities).map((city, index) => (
          <WeatherCard key={index} weather={city} isDashboard={true} />
        ))
      )}
    </div>
  );
}
