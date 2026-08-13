import { redirect } from "next/navigation";
import { getGoogleUser, updateOrCreateUserInfo } from "@/googleOauthUtils";
import { createSession } from "@/authUtils";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    redirect("/login?error=Missing+Google+authorization+code");
  }

  try {
    const oauthUserInfo = await getGoogleUser(code);
    const createdUser = await updateOrCreateUserInfo(oauthUserInfo);
    await createSession(createdUser);
    redirect("/dashboard");
  } catch (error) {
    const message = encodeURIComponent(error.message || "Google login failed");
    redirect(`/login?error=${message}`);
  }
}