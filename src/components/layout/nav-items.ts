import {
  Calendar,
  FileText,
  LayoutDashboard,
  Map,
  DollarSign,
  Users,
  ScanLine,
} from "lucide-react";

export const menuItems = {
  admin: [
    { title: "Jenis Lapangan", href: "/jenis-lapangan", icon: Map },
    { title: "Lapangan", href: "/kelola-lapangan", icon: LayoutDashboard },
    { title: "User", href: "/user", icon: Users },
    { title: "Rekap Pendapatan", href: "/rekap", icon: DollarSign },
    { title: "Audit Log", href: "/audit-log", icon: FileText },
  ],
  petugas: [
    { title: "Buat Booking", href: "/buat-booking", icon: Calendar },
    { title: "Daftar Booking", href: "/daftar-booking", icon: FileText },
    { title: "Scan QR", href: "/scan-qr", icon: ScanLine }, // <-- Tambahan
  ],
  penyewa: [
    { title: "Daftar Lapangan", href: "/lapangan", icon: LayoutDashboard }, // Ubah dari /jadwal
    { title: "Booking Saya", href: "/booking-saya", icon: FileText },
  ],
};
