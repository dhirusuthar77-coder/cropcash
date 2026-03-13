import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { LogOut } from "lucide-react";

const ROLE_LABELS: { [key: string]: { label: string; color: string } } = {
  farmer: { label: "Farmer", color: "bg-green-100 text-green-800" },
  admin: { label: "Admin", color: "bg-blue-100 text-blue-800" },
  fci: { label: "FCI Officer", color: "bg-purple-100 text-purple-800" },
};

export default function Header() {
  const { user } = useAuth();
  const roleInfo = ROLE_LABELS[user?.role || "farmer"];
  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? " " + user.lastName : ""}`
    : user?.email?.split("@")[0] || "User";

  return (
    <header className="bg-white shadow-sm border-b-4 border-primary" data-testid="header-main">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">🌾</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 leading-tight">AgriPay</h1>
              {user && (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500 truncate max-w-[120px]">{displayName}</span>
                  <Badge className={`text-xs px-1.5 py-0 h-4 ${roleInfo?.color}`}>
                    {roleInfo?.label}
                  </Badge>
                </div>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.href = '/api/logout'}
            className="text-gray-500 hover:text-gray-800 flex items-center gap-1.5"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
