import { Header } from "@/components/header";
import { QuickPostForm } from "@/components/quick-post-form";
import { IdeasFeed } from "@/components/ideas-feed";
import { StatusTracker } from "@/components/status-tracker";
import { ChallengesWidget } from "@/components/challenges-widget";
import { QuickActions } from "@/components/quick-actions";
import { RoleSwitchModal } from "@/components/role-switch-modal";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { useQuery } from "@tanstack/react-query";
import { authService } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Users, CheckCircle, Heart } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user } = useAuth();
  const { lastMessage } = useWebSocket();
  const { toast } = useToast();

  // Fetch user stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    queryFn: async () => {
      const token = authService.getToken();
      const response = await fetch("/api/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  // Handle real-time notifications
  useEffect(() => {
    if (lastMessage?.type === 'notification') {
      toast({
        title: lastMessage.data.title,
        description: lastMessage.data.message,
      });
    }
  }, [lastMessage, toast]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary to-accent p-6 rounded-xl text-primary-foreground">
            <h2 className="text-2xl font-bold mb-2" data-testid="text-welcome">
              Welcome back, {user.firstName} {user.lastName}!
            </h2>
            <p className="text-primary-foreground/90 mb-4">
              {user.role === 'villager' && "Share your ideas, solve community problems, and connect with innovators to build a better rural future."}
              {user.role === 'innovator' && "Discover challenges, propose solutions, and collaborate with the community to create impact."}
              {user.role === 'government' && "Review submissions, approve projects, and track the progress of rural development initiatives."}
              {user.role === 'admin' && "Manage the platform, moderate content, and ensure smooth operations for all users."}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">My Ideas Posted</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-ideas">
                    {statsLoading ? "-" : stats?.ideasPosted || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Solutions Received</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-solutions">
                    {statsLoading ? "-" : stats?.solutionsReceived || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Approved Projects</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-approved">
                    {statsLoading ? "-" : stats?.approvedProjects || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Community Impact</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-impact">
                    {statsLoading ? "-" : stats?.impactScore || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <Heart className="w-6 h-6 text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Ideas Feed & Quick Post */}
          <div className="lg:col-span-2 space-y-6">
            {(user.role === 'villager' || user.role === 'innovator') && <QuickPostForm />}
            <IdeasFeed />
          </div>
          
          {/* Right Column: Status Tracker & Quick Actions */}
          <div className="space-y-6">
            <StatusTracker />
            <ChallengesWidget />
            <QuickActions />
          </div>
        </div>
      </div>

      <RoleSwitchModal />
    </div>
  );
}
