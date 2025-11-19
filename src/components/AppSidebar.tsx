import { NavLink, useLocation } from "react-router-dom";
import { Home, BarChart3, Brain, Target, TrendingUp, Activity, HeartPulse, Database, LogOut, User } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
const navigationItems = [{
  title: "Overview",
  url: "/dashboard",
  icon: Home
}, {
  title: "Analytics",
  url: "/analytics",
  icon: BarChart3
}, {
  title: "Prediction",
  url: "/prediction",
  icon: Brain
}, {
  title: "Model Performance",
  url: "/model-performance",
  icon: Target
}, {
  title: "Feature Insights",
  url: "/feature-insights",
  icon: TrendingUp
}, {
  title: "Patient Records",
  url: "/records",
  icon: Database
}];
export function AppSidebar() {
  const location = useLocation();
  const {
    user,
    signOut
  } = useAuth();
  const {
    toast
  } = useToast();
  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account."
      });
    } catch (error) {
      toast({
        title: "Sign out failed",
        description: "There was an error signing you out. Please try again.",
        variant: "destructive"
      });
    }
  };
  const currentPath = location.pathname;
  const isActive = (path: string) => currentPath === path;
  return <Sidebar className="border-r border-border/40">
      <SidebarHeader className="border-b border-border/40 p-6 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="p-2 gradient-medical rounded-lg">
            <HeartPulse className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Liver Health
            </h2>
            <p className="text-sm text-muted-foreground">
              Analytics Dashboard
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-slate-50">
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map(item => <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} className={({
                  isActive
                }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition-medical ${isActive ? "bg-primary text-primary-foreground shadow-medical" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}>
                      <item.icon className="h-5 w-5" />
                      <span className="text-slate-800 text-center font-extrabold">{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <div className="p-4 gradient-subtle rounded-lg border border-border/40">
              <div className="flex items-center gap-3 mb-3">
                <Activity className="h-5 w-5 text-primary" />
                <span className="font-medium text-sm">Dataset Info</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• 583 Patient Records</p>
                <p>• 416 Liver Disease Cases</p>
                <p>• 167 Healthy Cases</p>
                <p>• 9 Biomarker Features</p>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="bg-slate-50">
        <div className="space-y-4 p-3 bg-slate-50">
          {user && <div className="flex items-center gap-3 p-2 border border-border/40 rounded-lg">
              <User className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.email}</p>
                <p className="text-xs text-muted-foreground">Authenticated</p>
              </div>
            </div>}
          <Button onClick={handleSignOut} variant="outline" size="sm" className="w-full justify-start gap-2">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
          <div className="text-xs text-muted-foreground text-center">
            Medical Analytics Dashboard v1.0
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>;
}