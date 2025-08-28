import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { Bell, Leaf } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { authService } from "@/lib/auth";

export function Header() {
  const { user, logout } = useAuth();
  const [currentRole, setCurrentRole] = useState(user?.role || "villager");

  // Fetch notifications count
  const { data: notifications } = useQuery({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      const token = authService.getToken();
      const response = await fetch("/api/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch notifications");
      return response.json();
    },
  });

  const unreadCount = notifications?.filter((n: any) => !n.read).length || 0;

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-logo">RuralConnect+</h1>
              <p className="text-xs text-muted-foreground">Digital Collaboration Platform</p>
            </div>
          </div>

          {/* Role Selector */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg">
              <span className="text-sm text-muted-foreground">Viewing as:</span>
              <Select value={currentRole} onValueChange={setCurrentRole}>
                <SelectTrigger className="border-none bg-transparent" data-testid="select-viewingRole">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="villager">Villager (User)</SelectItem>
                  <SelectItem value="innovator">Innovator</SelectItem>
                  <SelectItem value="government">Government Official</SelectItem>
                  <SelectItem value="admin">Platform Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* User Profile */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button 
              className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full text-xs flex items-center justify-center text-accent-foreground">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            
            {/* User Avatar */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium" data-testid="text-username">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground capitalize" data-testid="text-userRole">
                  {user?.role}
                </p>
              </div>
            </div>

            {/* Logout Button */}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={logout}
              data-testid="button-logout"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
