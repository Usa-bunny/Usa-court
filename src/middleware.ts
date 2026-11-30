import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "rahasia-super-aman-123",
);

const roleRoutes: Record<string, string[]> = {
  penyewa: ["/lapangan", "/booking-saya", "/booking", "/pembayaran"],
  petugas: ["/buat-booking", "/daftar-booking", "/scan-qr"],
  admin: [
    "/jenis-lapangan",
    "/kelola-lapangan",
    "/user",
    "/rekap",
    "/audit-log",
  ],
};

function getRedirectUrl(role: string): string {
  switch (role) {
    case "admin":
      return "/kelola-lapangan";
    case "petugas":
      return "/daftar-booking";
    default:
      return "/lapangan";
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Redirect otomatis ke Webflow jika user mengakses route "/"
  if (path === "/") {
    return NextResponse.redirect("https://usa-court.webflow.io/");
  }

  const token = request.cookies.get("session")?.value;

  if (!token) {
    const isProtected = Object.values(roleRoutes)
      .flat()
      .some((route) => path.startsWith(route));

    if (isProtected) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    const userRole = payload.role as string;

    if (path === "/login" || path === "/register") {
      return NextResponse.redirect(
        new URL(getRedirectUrl(userRole), request.url),
      );
    }

    const allowedRoutes = roleRoutes[userRole] || [];
    const isAuthorized = allowedRoutes.some((route) => path.startsWith(route));

    if (!isAuthorized) {
      return NextResponse.redirect(
        new URL(getRedirectUrl(userRole), request.url),
      );
    }
  } catch (error) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
