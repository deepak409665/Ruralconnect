import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { TrendingUp, ArrowUp, MessageCircle, Share } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function IdeasFeed() {
  const [filter, setFilter] = useState<'all' | 'myIdeas' | 'following'>('all');
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: ideas, isLoading } = useQuery({
    queryKey: ["/api/ideas", filter],
    queryFn: async () => {
      let url = "/api/ideas";
      if (filter === 'myIdeas' && user) {
        url = `/api/ideas?authorId=${user.id}`;
      } else if (filter === 'following') {
        url = "/api/ideas?following=true";
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch ideas");
      return response.json();
    },
  });

  const voteMutation = useMutation({
    mutationFn: async ({ ideaId, type }: { ideaId: string; type: 'upvote' | 'downvote' }) => {
      const response = await fetch(`/api/ideas/${ideaId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ type }),
      });
      if (!response.ok) throw new Error("Failed to vote");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
    },
    onError: () => {
      toast({
        title: "Vote failed",
        description: "Unable to record your vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleVote = (ideaId: string, type: 'upvote' | 'downvote') => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please log in to vote on ideas.",
        variant: "destructive",
      });
      return;
    }
    voteMutation.mutate({ ideaId, type });
  };

  const handleShare = (idea: any) => {
    if (navigator.share) {
      navigator.share({
        title: idea.title,
        text: idea.description,
        url: window.location.href + `?idea=${idea.id}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.href + `?idea=${idea.id}`);
      toast({
        title: "Link copied",
        description: "Idea link copied to clipboard!",
      });
    }
  };

  const filteredIdeas = ideas?.filter((idea: any) => {
    if (filter === 'myIdeas' && user) {
      return idea.authorId === user.id;
    }
    return true;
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
            <Button 
              size="sm" 
              variant={filter === 'all' ? 'default' : 'ghost'}
              onClick={() => setFilter('all')}
              data-testid="filter-all"
            >
              All
            </Button>
            <Button 
              size="sm" 
              variant={filter === 'myIdeas' ? 'default' : 'ghost'}
              onClick={() => setFilter('myIdeas')}
              data-testid="filter-myIdeas"
            >
              My Ideas
            </Button>
            <Button 
              size="sm" 
              variant={filter === 'following' ? 'default' : 'ghost'}
              onClick={() => setFilter('following')}
              data-testid="filter-following"
            >
              Following
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filteredIdeas?.length === 0 ? (
            <div className="text-center py-8" data-testid="empty-ideas">
              <p className="text-muted-foreground">
                {filter === 'myIdeas' ? "You haven't posted any ideas yet." :
                 filter === 'following' ? "You're not following anyone yet." :
                 "No ideas posted yet. Be the first to share your idea!"}
              </p>
            </div>
          ) : (
            filteredIdeas?.map((idea: any) => (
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
                      onClick={() => handleVote(idea.id, 'upvote')}
                      disabled={voteMutation.isPending}
                      data-testid={`upvote-${idea.id}`}
                    >
                      <ArrowUp className="w-4 h-4" />
                      <span className="text-sm">{idea.upvotes || 0}</span>
                    </button>
                    <button 
                      className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                      onClick={() => toast({
                        title: "Comments",
                        description: "Comment system coming soon!",
                      })}
                      data-testid={`comments-${idea.id}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">{idea.commentsCount || 0}</span>
                    </button>
                    <button 
                      className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                      onClick={() => handleShare(idea)}
                      data-testid={`share-${idea.id}`}
                    >
                      <Share className="w-4 h-4" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                  <Button 
                    variant="link" 
                    size="sm"
                    onClick={() => toast({
                      title: "Solutions",
                      description: "Solutions view coming soon!",
                    })}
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
            <Button 
              variant="link" 
              onClick={() => toast({
                title: "Load More",
                description: "Pagination coming soon!",
              })}
              data-testid="button-loadMore"
            >
              Load More Ideas
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
