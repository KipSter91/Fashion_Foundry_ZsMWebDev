import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/(account)(.*)",
    "/(admin)(.*)",
    // Protect API routes if needed later
  ],
};
