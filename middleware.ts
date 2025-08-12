import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export default clerkMiddleware((auth, req) => {
  // Skip authentication for Stripe webhook
  if (req.nextUrl.pathname === "/api/stripe/webhook") {
    return;
  }

  // Add pathname to headers for layout detection
  const response = NextResponse.next();
  response.headers.set("x-pathname", req.nextUrl.pathname);

  return response;
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
