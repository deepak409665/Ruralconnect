import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListChecks } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { authService } from "@/lib/auth";

export function StatusTracker() {
  const { user } = useAuth();

  const { data: userIdeas, isLoading } = useQuery({
    queryKey: ["/api/ideas", { author: user?.id }],
    queryFn: async () => {
      const token = authService.getToken();
      const response = await fetch("/api/ideas", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch ideas");
      const allIdeas = await response.json();
      return allIdeas.filter((idea: any) => idea.authorId === user?.id);
    },
    enabled: !!user,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "proposed": return "border-l-muted-foreground bg-muted/30";
      case "in_review": return "border-l-chart-2 bg-chart-2/5";
      case "approved": return "border-l-primary bg-primary/5";
      case "completed": return "border-l-primary bg-primary/5";
      case "rejected": return "border-l-destructive bg-destructive/5";
      default: return "border-l-muted-foreground bg-muted/30";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "proposed": return "PROPOSED";
      case "in_review": return "IN REVIEW";
      case "approved": return "APPROVED";
      case "completed": return "COMPLETED";
      case "rejected": return "REJECTED";
      default: return status ? status.toUpperCase() : "UNKNOWN";
    }
  };

  const getProgressWidth = (status: string) => {
    switch (status) {
      case "proposed": return "25%";
      case "in_review": return "60%";
      case "approved": return "85%";
      case "completed": return "100%";
      case "rejected": return "15%";
      default: return "0%";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Projects Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse border-l-4 border-l-muted pl-4 py-3 rounded-r-lg">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-2 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="title-statusTracker">
          <ListChecks className="w-5 h-5 mr-2 text-primary" />
          My Projects Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {userIdeas?.length === 0 ? (
            <div className="text-center py-4" data-testid="empty-projects">
              <p className="text-muted-foreground text-sm">No projects yet. Post your first idea!</p>
            </div>
          ) : (
            userIdeas?.slice(0, 3).map((idea: any) => (
              <div 
                key={idea.id}
                className={`border-l-4 pl-4 py-3 rounded-r-lg ${getStatusColor(idea.status)}`}
                data-testid={`project-${idea.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-foreground" data-testid={`project-title-${idea.id}`}>
                    {idea.title}
                  </h4>
                  <span className="text-xs font-medium" data-testid={`project-status-${idea.id}`}>
                    {getStatusText(idea.status)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {idea.status === "proposed" && "Waiting for community votes"}
                  {idea.status === "in_review" && "Government official reviewing proposal"}
                  {idea.status === "approved" && "Innovator working on solution"}
                  {idea.status === "completed" && "Project successfully completed"}
                  {idea.status === "rejected" && "Project was not approved"}
                </p>
                <div className="w-full bg-background rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      idea.status === "completed" || idea.status === "approved" ? "bg-primary" :
                      idea.status === "in_review" ? "bg-chart-2" :
                      idea.status === "rejected" ? "bg-destructive" : "bg-muted-foreground"
                    }`}
                    style={{ width: getProgressWidth(idea.status) }}
                  ></div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {userIdeas?.length > 3 && (
          <Button variant="link" className="w-full mt-4" data-testid="button-viewAllProjects">
            View All Projects
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
