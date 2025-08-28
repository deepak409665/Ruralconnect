import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function ChallengesWidget() {
  const { data: challenges, isLoading } = useQuery({
    queryKey: ["/api/challenges"],
    queryFn: async () => {
      const response = await fetch("/api/challenges");
      if (!response.ok) throw new Error("Failed to fetch challenges");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Challenges</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse p-4 rounded-lg border">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-3"></div>
                <div className="h-2 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getDaysLeft = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} days left` : "Expired";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="title-challenges">
          <Target className="w-5 h-5 mr-2 text-accent" />
          Active Challenges
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {challenges?.length === 0 ? (
            <div className="text-center py-4" data-testid="empty-challenges">
              <p className="text-muted-foreground text-sm">No active challenges at the moment.</p>
            </div>
          ) : (
            challenges?.slice(0, 2).map((challenge: any) => (
              <div 
                key={challenge.id}
                className="bg-gradient-to-r from-accent/10 to-primary/10 p-4 rounded-lg border border-accent/20"
                data-testid={`challenge-${challenge.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-foreground" data-testid={`challenge-title-${challenge.id}`}>
                    {challenge.title}
                  </h4>
                  {challenge.prize && (
                    <Badge className="bg-accent text-accent-foreground">
                      {formatCurrency(challenge.prize)}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-3" data-testid={`challenge-description-${challenge.id}`}>
                  {challenge.description}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {challenge.participantsCount || 0} participants
                  </span>
                  <span className="text-accent font-medium">
                    {challenge.deadline ? getDaysLeft(challenge.deadline) : "No deadline"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        
        <Button 
          className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90"
          data-testid="button-viewAllChallenges"
        >
          View All Challenges
        </Button>
      </CardContent>
    </Card>
  );
}
