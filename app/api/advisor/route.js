import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { connectToDB } from "@/app/api/db";
import { getSession } from "@/authUtils";
import { getWeatherAdvisor } from "@/app/lib/ai/weather-advisor";

export async function POST(request) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const city = typeof body?.city === "string" ? body.city.trim() : "";
  if (!city) {
    return NextResponse.json({ error: "A city is required" }, { status: 400 });
  }

  const context = typeof body?.context === "string" ? body.context.trim() : "";

  const { db } = await connectToDB();
  const savedCity = await db.collection("cities").findOne({
    city,
    userId: new ObjectId(session.userId),
  });

  if (!savedCity) {
    return NextResponse.json(
      { error: "City not found in your dashboard" },
      { status: 404 }
    );
  }

  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 500 });
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
  const weatherRes = await fetch(url);
  const weather = await weatherRes.json();

  if (!weatherRes.ok || weather?.cod !== 200) {
    return NextResponse.json(
      { error: weather?.message || "Could not fetch weather" },
      { status: 502 }
    );
  }

  let advisorResult;
  try {
    advisorResult = await getWeatherAdvisor({ city, weather, context });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Weather advice could not be generated. Please try again." },
      { status: 502 }
    );
  }

  return NextResponse.json(advisorResult);
}
