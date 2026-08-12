import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
    title: "Weather App",
    description: "Weather website built with Next.js",
};

export default async function RootLayout({ children }) {

    async function logout() {
        'use server';
        const cookieStore = await cookies();
        cookieStore.delete('session');
        redirect('/login');
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');

    return (
        <html lang="en">
            <body>
                <Navbar />
                <main>
                    {children}
                </main>
            </body>
        </html>
    );
}