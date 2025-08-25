import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function Header() {
  const [language, setLanguage] = useState("EN");
  const { user } = useAuth();

  const toggleLanguage = () => {
    setLanguage(language === "EN" ? "हि" : "EN");
  };

  return (
    <header className="bg-white shadow-lg border-b-4 border-primary" data-testid="header-main">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🌾</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">AgriPay</h1>
          </div>
          <div className="flex items-center space-x-4">
            {/* Language Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className="bg-gray-100 px-3 py-2 rounded-lg text-sm font-medium"
              data-testid="button-language-toggle"
            >
              <i className="fas fa-language mr-1"></i>
              <span>{language}</span>
            </Button>
            {/* User Profile */}
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                {user?.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white">👤</span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-600 hover:text-gray-800"
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
