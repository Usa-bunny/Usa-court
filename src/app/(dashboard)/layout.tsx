import { Suspense } from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import DashboardBar from "@/components/layout/dashboard-bar";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "rahasia-super-aman-123",
);

async function AuthWrapper({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get("session")?.value;
  if (!token) redirect("/login");

  let user;
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    user = {
      username: payload.username as string,
      role: payload.role as string,
    };
  } catch (error) {
    redirect("/login");
  }

  // Baca preferensi layout dari cookie (default: sidebar)
  const layoutPref = (await cookies()).get("layout_pref")?.value as "sidebar" | "navbar" || "sidebar";

  return (
    <DashboardBar user={user} layoutType={layoutPref}>
      {children}
    </DashboardBar>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <p className="text-muted-foreground animate-pulse">Memuat dashboard...</p>
        </div>
      }
    >
      <AuthWrapper>{children}</AuthWrapper>
    </Suspense>
  );
}