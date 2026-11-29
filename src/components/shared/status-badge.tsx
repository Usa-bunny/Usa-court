import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "menunggu_pembayaran":
      return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Menunggu Bayar</Badge>;
    case "dibayar":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Dibayar</Badge>;
    case "selesai":
      return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Selesai</Badge>;
    case "dibatalkan":
      return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Dibatalkan</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}