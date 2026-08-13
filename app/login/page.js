import { redirect } from "next/navigation";
import { connectToDB } from "@/app/api/db";
import { getGoogleOauthUrl } from "@/googleOauthUtils";
import { comparePassword, createSession } from "@/authUtils";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const error = params?.error;

  async function loginWithEmail(formData) {
    "use server";

    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      redirect("/login?error=Please+enter+both+email+and+password");
    }

    const { db } = await connectToDB();
    const user = await db.collection("users").findOne({ email });

    if (!user || user.authProvider !== "credentials") {
      redirect("/login?error=Invalid+email+or+password");
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      redirect("/login?error=Invalid+email+or+password");
    }

    await createSession(user);
    redirect("/dashboard");
  }

  async function loginWithGoogle() {
    "use server";
    redirect(getGoogleOauthUrl());
  }

  return (
    <div className="flex flex-col items-center py-10 px-4">
      <h1 className="text-4xl font-bold mb-2">🔐 Login</h1>
      <p className="text-gray-500 mb-8">Sign in to continue</p>

      <div className="border border-gray-200 rounded-2xl p-8 shadow bg-white w-full max-w-md">
        {error && (
          <div className="mb-4 border border-red-200 rounded-xl p-3 bg-red-50 text-red-600 text-sm">
            {decodeURIComponent(error)}
          </div>
        )}

        <form action={loginWithEmail} className="mb-6">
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
            className="w-full mb-3 bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition"
          >
            Login
          </button>
        </form>

        <form action={loginWithGoogle}>
          <button
            type="submit"
            className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
          >
            Login with Google
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Don&apos;t have an account?{" "}
          <a href="/signup" className="text-blue-500 font-medium hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}