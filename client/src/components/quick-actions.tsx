import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Users, BookOpen, MessageSquare, Phone } from "lucide-react";

export function QuickActions() {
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
