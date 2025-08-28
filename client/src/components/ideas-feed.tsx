import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, ArrowUp, MessageCircle, Share } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function IdeasFeed() {
  const { data: ideas, isLoading } = useQuery({
    queryKey: ["/api/ideas"],
    queryFn: async () => {
      const response = await fetch("/api/ideas");
      if (!response.ok) throw new Error("Failed to fetch ideas");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                <div className="h-16 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "proposed": return "bg-muted text-muted-foreground";
      case "in_review": return "bg-chart-2/10 text-chart-2";
      case "approved": return "bg-primary/10 text-primary";
      case "completed": return "bg-primary/10 text-primary";
      case "rejected": return "bg-destructive/10 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "proposed": return "Proposed";
      case "in_review": return "In Review";
      case "approved": return "Approved";
      case "completed": return "Completed";
      case "rejected": return "Rejected";
      default: return status;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="title-communityIdeas">
            <TrendingUp className="w-5 h-5 mr-2 text-primary" />
            Community Ideas
          </CardTitle>
          <div className="flex space-x-2">
            <Button size="sm" data-testid="filter-all">All</Button>
            <Button size="sm" variant="ghost" data-testid="filter-myIdeas">My Ideas</Button>
            <Button size="sm" variant="ghost" data-testid="filter-following">Following</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {ideas?.length === 0 ? (
            <div className="text-center py-8" data-testid="empty-ideas">
              <p className="text-muted-foreground">No ideas posted yet. Be the first to share your idea!</p>
            </div>
          ) : (
            ideas?.map((idea: any) => (
              <div 
                key={idea.id} 
                className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                data-testid={`idea-card-${idea.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-sm font-medium">
                        {idea.author?.firstName?.[0]}{idea.author?.lastName?.[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground" data-testid={`author-${idea.id}`}>
                        {idea.author?.firstName} {idea.author?.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(idea.createdAt), { addSuffix: true })} • {idea.category?.name}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(idea.status)}>
                    {getStatusText(idea.status)}
                  </Badge>
                </div>
                
                <h4 className="font-semibold text-foreground mb-2" data-testid={`title-${idea.id}`}>
                  {idea.title}
                </h4>
                <p className="text-muted-foreground text-sm mb-4" data-testid={`description-${idea.id}`}>
                  {idea.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button 
                      className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`upvote-${idea.id}`}
                    >
                      <ArrowUp className="w-4 h-4" />
                      <span className="text-sm">{idea.upvotes || 0}</span>
                    </button>
                    <button 
                      className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`comments-${idea.id}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">{idea.commentsCount || 0}</span>
                    </button>
                    <button 
                      className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`share-${idea.id}`}
                    >
                      <Share className="w-4 h-4" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                  <Button 
                    variant="link" 
                    size="sm"
                    data-testid={`viewSolutions-${idea.id}`}
                  >
                    View Solutions ({idea.solutionsCount || 0})
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {ideas?.length > 0 && (
          <div className="mt-6 text-center">
            <Button variant="link" data-testid="button-loadMore">
              Load More Ideas
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
