import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { connectToDB } from "@/app/api/db";
import { getSession } from "@/authUtils";

export async function GET() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await connectToDB();
  const cities = await db
    .collection("cities")
    .find({ userId: new ObjectId(session.userId) })
    .toArray();

  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 500 });
  }

  const cityNames = {};
  for (const city of cities) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city.city)}&units=metric&appid=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    cityNames[city.city] = data;
  }

  return NextResponse.json(cityNames);
}