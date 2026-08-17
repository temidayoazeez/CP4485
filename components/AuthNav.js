import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { connectToDB } from "@/app/api/db";
import { getSession } from "@/authUtils";

export default async function AuthNav() {
  async function logout() {
    "use server";
    const cookieStore = await cookies();
    cookieStore.delete("session");
    redirect("/login");
  }

  const session = await getSession();

  if (!session?.userId) {
    return (
      <Link
        href="/login"
        className="text-white/90 hover:text-white transition-colors duration-200"
      >
        Login
      </Link>
    );
  }

  const { db } = await connectToDB();
  const user = await db.collection("users").findOne({
    _id: new ObjectId(session.userId),
  });

  return (
    <div className="flex items-center gap-4">
      {user?.picture && (
        <img
          src={user.picture}
          alt="Profile"
          width={40}
          className="w-8 h-8 rounded-full border-2 border-white/50"
        />
      )}
      <span className="text-white/90 text-sm hidden sm:inline">
        {user?.name || session.email}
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