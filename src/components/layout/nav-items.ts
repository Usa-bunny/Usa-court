import {
  Calendar,
  FileText,
  LayoutDashboard,
  Map,
  DollarSign,
  Users,
  ScanLine,
  Home,
} from "lucide-react";

export const menuItems = {
  admin: [
    { title: "Beranda", href: "https://usa-court.webflow.io/", icon: Home },
    { title: "Jenis Lapangan", href: "/jenis-lapangan", icon: Map },
    { title: "Lapangan", href: "/kelola-lapangan", icon: LayoutDashboard },
    { title: "User", href: "/user", icon: Users },
    { title: "Rekap Pendapatan", href: "/rekap", icon: DollarSign },
    { title: "Audit Log", href: "/audit-log", icon: FileText },
  ],
  petugas: [
    { title: "Beranda", href: "https://usa-court.webflow.io/", icon: Home },
    { title: "Buat Booking", href: "/buat-booking", icon: Calendar },
    { title: "Daftar Booking", href: "/daftar-booking", icon: FileText },
    { title: "Scan QR", href: "/scan-qr", icon: ScanLine },
  ],
  penyewa: [
    { title: "Beranda", href: "https://usa-court.webflow.io/", icon: Home },
    { title: "Daftar Lapangan", href: "/lapangan", icon: LayoutDashboard },
    { title: "Booking Saya", href: "/booking-saya", icon: FileText },
  ],
};
