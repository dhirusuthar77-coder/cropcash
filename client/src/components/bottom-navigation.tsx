import { Button } from "@/components/ui/button";
import { Home, TrendingUp, Bell, User } from "lucide-react";

export default function BottomNavigation() {
  const navItems = [
    { icon: Home, label: "Home", active: true },
    { icon: TrendingUp, label: "Analytics", active: false },
    { icon: Bell, label: "Alerts", active: false },
    { icon: User, label: "Profile", active: false },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2" data-testid="bottom-navigation">
      <div className="flex justify-around">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Button
              key={index}
              variant="ghost"
              className={`flex flex-col items-center py-2 ${
                item.active ? "text-primary" : "text-gray-400"
              }`}
              data-testid={`button-nav-${item.label.toLowerCase()}`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
