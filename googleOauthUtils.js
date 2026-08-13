import { google } from "googleapis";
import { connectToDB } from "./app/api/db";

const oauthClient = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_SECRET,
  process.env.GOOGLE_REDIRECT
);

export const getGoogleOauthUrl = () => {
  const scopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
  ];

  return oauthClient.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes,
  });
};

export const getGoogleUser = async (code) => {
  const { tokens } = await oauthClient.getToken(code);
  const response = await fetch(
    `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${tokens.access_token}`
  );
  return response.json();
};

export const updateOrCreateUserInfo = async (oauthUserInfo) => {
  const { db } = await connectToDB();
  const { id, email, name, picture } = oauthUserInfo;

  let user = await db.collection("users").findOne({ email });

  if (user?.authProvider === "credentials") {
    throw new Error("This email uses password login. Sign in with email instead.");
  }

  if (!user) {
    const result = await db.collection("users").insertOne({
      email,
      id,
      name,
      picture,
      authProvider: "google",
    });
    user = {
      _id: result.insertedId,
      email,
      id,
      name,
      picture,
      authProvider: "google",
    };
  }

  return user;
};