import { redirect } from "next/navigation";
import { connectToDB } from "@/app/api/db";
import { createSession, hashPassword } from "@/authUtils";

export default async function SignupPage({ searchParams }) {
  const params = await searchParams;
  const error = params?.error;

  async function signup(formData) {
    "use server";

    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      redirect("/signup?error=Please+enter+both+email+and+password");
    }

    const { db } = await connectToDB();
    const existingUser = await db.collection("users").findOne({ email });

    if (existingUser) {
      redirect("/signup?error=An+account+with+this+email+already+exists");
    }

    const passwordHash = await hashPassword(password);
    const result = await db.collection("users").insertOne({
      email,
      passwordHash,
      name: email,
      authProvider: "credentials",
    });

    const user = {
      _id: result.insertedId,
      email,
      name: email,
    };

    await createSession(user);
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col items-center py-10 px-4">
      <h1 className="text-4xl font-bold mb-2">🔐 Sign Up</h1>
      <p className="text-gray-500 mb-8">Create an account to get started</p>

      <form
        action={signup}
        className="border border-gray-200 rounded-2xl p-8 shadow bg-white w-full max-w-md"
      >
        {error && (
          <div className="mb-4 border border-red-200 rounded-xl p-3 bg-red-50 text-red-600 text-sm">
            {decodeURIComponent(error)}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            name="email"
            type="email"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
            placeholder="Enter your email"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input
            name="password"
            type="password"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
            placeholder="Enter your password"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition"
        >
          Sign Up
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <a href="/login" className="text-blue-500 font-medium hover:underline">
            Log in
          </a>
        </p>
      </form>
    </div>
  );
}