import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Zap, Users, BookOpen, MessageSquare, Phone } from "lucide-react";

export function QuickActions() {
  const { toast } = useToast();

  const handleActionClick = (actionLabel: string) => {
    switch (actionLabel) {
      case "Find Collaborators":
        toast({
          title: "Find Collaborators",
          description: "Feature coming soon! Connect with innovators in your area.",
        });
        break;
      case "Learn & Resources":
        toast({
          title: "Learn & Resources",
          description: "Access training materials and best practices.",
        });
        break;
      case "Community Chat":
        toast({
          title: "Community Chat",
          description: "Join live discussions with community members.",
        });
        break;
      case "Contact Support":
        toast({
          title: "Contact Support",
          description: "Get help from our support team via email or phone.",
        });
        break;
      default:
        toast({
          title: actionLabel,
          description: "Feature is being developed.",
        });
    }
  };

  const actions = [
    {
      icon: Users,
      label: "Find Collaborators",
      color: "text-primary",
      testId: "action-collaborators"
    },
    {
      icon: BookOpen,
      label: "Learn & Resources",
      color: "text-accent",
      testId: "action-resources"
    },
    {
      icon: MessageSquare,
      label: "Community Chat",
      color: "text-chart-3",
      testId: "action-chat"
    },
    {
      icon: Phone,
      label: "Contact Support",
      color: "text-chart-4",
      testId: "action-support"
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="title-quickActions">
          <Zap className="w-5 h-5 mr-2 text-primary" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button
              key={action.testId}
              variant="outline"
              className="flex flex-col items-center p-4 h-auto text-center space-y-2"
              onClick={() => handleActionClick(action.label)}
              data-testid={action.testId}
            >
              <action.icon className={`w-6 h-6 ${action.color}`} />
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
