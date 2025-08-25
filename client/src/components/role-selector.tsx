import { Button } from "@/components/ui/button";
import { User, Settings, BarChart3 } from "lucide-react";

interface RoleSelectorProps {
  activeRole: string;
  onRoleChange: (role: string) => void;
}

export default function RoleSelector({ activeRole, onRoleChange }: RoleSelectorProps) {
  const roles = [
    { id: "farmer", label: "Farmer", icon: User },
    { id: "admin", label: "Admin", icon: Settings },
    { id: "fci", label: "FCI", icon: BarChart3 },
  ];

  return (
    <div className="bg-white border-b" data-testid="role-selector">
      <div className="px-4 py-2">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Button
                key={role.id}
                variant={activeRole === role.id ? "default" : "ghost"}
                className={`flex-1 text-center py-3 rounded-md text-sm font-medium transition-all ${
                  activeRole === role.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent text-gray-600"
                }`}
                onClick={() => onRoleChange(role.id)}
                data-testid={`button-role-${role.id}`}
              >
                <Icon className="w-4 h-4 mr-2" />
                <span>{role.label}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
