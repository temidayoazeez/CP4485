import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function AuthNav() {
  async function logout() {
    "use server";
    const cookieStore = await cookies();
    cookieStore.delete("session");
    redirect("/login");
  }

  const user = await getAuthenticatedUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="text-white/90 hover:text-white transition-colors duration-200"
      >
        Login
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {user.picture && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.picture}
          alt={user.name || "Profile"}
          className="w-8 h-8 rounded-full border-2 border-white/50"
        />
      )}
      <span className="text-white/90 text-sm hidden sm:inline">
        {user.name || user.email}
      </span>
      <form action={logout}>
        <button
          type="submit"
          className="text-white/90 hover:text-white transition-colors duration-200 font-medium"
        >
          Logout
        </button>
      </form>
    </div>
  );
}
