import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  User, 
  Lightbulb, 
  ShieldCheck, 
  Settings,
  Plus,
  Mic,
  ArrowUp,
  Eye,
  Search,
  Upload,
  Users,
  Trophy,
  ClipboardCheck,
  UserCheck,
  BarChart,
  MessageCircle,
  UserCog,
  Flag,
  PieChart,
  Shield
} from "lucide-react";

export function RoleSwitchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, login } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const switchRoleMutation = useMutation({
    mutationFn: async (newRole: string) => {
      const response = await fetch(`/api/auth/switch-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (!response.ok) throw new Error("Failed to switch role");
      return response.json();
    },
    onSuccess: (data) => {
      login(data.user, data.token);
      queryClient.invalidateQueries();
      setIsOpen(false);
      toast({
        title: "Role switched successfully",
        description: `You are now viewing as ${data.user.role}`,
      });
    },
    onError: () => {
      toast({
        title: "Role switch failed",
        description: "Unable to switch role. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRoleSwitch = (roleKey: string) => {
    if (user?.role !== roleKey) {
      switchRoleMutation.mutate(roleKey);
    }
  };

  const roles = [
    {
      key: "villager",
      title: "Villager View",
      subtitle: "Problem Posters",
      icon: User,
      color: "bg-primary",
      iconColor: "text-primary-foreground",
      borderColor: "border-primary/20",
      bgColor: "bg-primary/5",
      features: [
        { icon: Plus, text: "Post Problems/Ideas" },
        { icon: Mic, text: "Voice Input Support" },
        { icon: ArrowUp, text: "Vote & Comment" },
        { icon: Eye, text: "Track Progress" },
      ],
    },
    {
      key: "innovator",
      title: "Innovator View",
      subtitle: "Solution Providers",
      icon: Lightbulb,
      color: "bg-accent",
      iconColor: "text-accent-foreground",
      borderColor: "border-accent/20",
      bgColor: "bg-accent/5",
      features: [
        { icon: Search, text: "Browse Challenges" },
        { icon: Upload, text: "Submit Solutions" },
        { icon: Users, text: "Collaboration Hub" },
        { icon: Trophy, text: "Leaderboards" },
      ],
    },
    {
      key: "government",
      title: "Government View",
      subtitle: "Official Reviewers",
      icon: ShieldCheck,
      color: "bg-chart-3",
      iconColor: "text-white",
      borderColor: "border-chart-3/20",
      bgColor: "bg-chart-3/5",
      features: [
        { icon: ClipboardCheck, text: "Review Submissions" },
        { icon: UserCheck, text: "Approve/Reject" },
        { icon: BarChart, text: "Impact Reports" },
        { icon: MessageCircle, text: "Secure Messaging" },
      ],
    },
    {
      key: "admin",
      title: "Admin View",
      subtitle: "Platform Managers",
      icon: Settings,
      color: "bg-destructive",
      iconColor: "text-destructive-foreground",
      borderColor: "border-destructive/20",
      bgColor: "bg-destructive/5",
      features: [
        { icon: UserCog, text: "Manage Users" },
        { icon: Flag, text: "Content Moderation" },
        { icon: PieChart, text: "Analytics Dashboard" },
        { icon: Shield, text: "Security Settings" },
      ],
    },
  ];

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-40"
        data-testid="button-openRoleModal"
      >
        View Roles
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="title-roleModal">Role-Based Dashboard Views</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((role) => (
              <Card 
                key={role.key}
                className={`${role.bgColor} border ${role.borderColor}`}
                data-testid={`role-card-${role.key}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className={`w-10 h-10 ${role.color} rounded-lg flex items-center justify-center`}>
                      <role.icon className={`w-5 h-5 ${role.iconColor}`} />
                    </div>
                    <div>
                      <h3 className={`font-semibold ${role.key === 'villager' ? 'text-primary' : role.key === 'innovator' ? 'text-accent' : role.key === 'government' ? 'text-chart-3' : 'text-destructive'}`}>
                        {role.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{role.subtitle}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3 text-sm mb-4">
                    {role.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <feature.icon className={`w-4 h-4 ${role.key === 'villager' ? 'text-primary' : role.key === 'innovator' ? 'text-accent' : role.key === 'government' ? 'text-chart-3' : 'text-destructive'}`} />
                        <span>{feature.text}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    className={`w-full text-sm font-medium ${
                      role.key === 'villager' ? 'bg-primary text-primary-foreground' :
                      role.key === 'innovator' ? 'bg-accent text-accent-foreground' :
                      role.key === 'government' ? 'bg-chart-3 text-white' :
                      'bg-destructive text-destructive-foreground'
                    }`}
                    disabled={user?.role === role.key || switchRoleMutation.isPending}
                    onClick={() => handleRoleSwitch(role.key)}
                    data-testid={`button-switch-${role.key}`}
                  >
                    {switchRoleMutation.isPending ? "Switching..." : 
                     user?.role === role.key ? "Current View" : `Switch to ${role.title.split(' ')[0]} View`}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <Card className="mt-6">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2" data-testid="text-workflowOverview">Workflow Overview</h4>
              <p className="text-sm text-muted-foreground">
                <strong>Flow:</strong> Villager posts problem → Innovator proposes solution → Government reviews & approves → Admin ensures smooth operation
              </p>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    </>
  );
}
