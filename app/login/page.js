import { redirect } from "next/navigation";
import { getGoogleOauthUrl } from "@/googleOauthUtils";

export default function LoginPage() {
  async function loginWithGoogle() {
    "use server";
    redirect(getGoogleOauthUrl());
  }

  return (
    <div className="flex flex-col items-center py-10 px-4">
      <h1 className="text-4xl font-bold mb-2">Login</h1>
      <p className="text-gray-500 mb-8">Sign in with your Google account to continue</p>

      <form
        action={loginWithGoogle}
        className="border border-gray-200 rounded-2xl p-8 shadow bg-white w-full max-w-md"
      >
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition"
        >
          Login with Google
        </button>
      </form>
    </div>
  );
}
