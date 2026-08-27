import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, LANGUAGES } from "@/contexts/LanguageContext";
import { ReactNode, useState } from "react";
import { Leaf, LayoutDashboard, Bug, Sprout, TrendingUp, FlaskConical, LogOut, Menu, X, Globe, PanelLeftClose, PanelLeft, Bell, Headset, Store, ShoppingBag, BarChart3, User, Settings, ChevronRight } from "lucide-react";
import { ChatBot } from "@/components/ChatBot";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserProfileModal } from "@/components/UserProfileModal";
import { UserSettingsModal } from "@/components/UserSettingsModal";
import { cn } from "@/lib/utils";

const serviceItems = [
  { labelKey: "nav.disease", path: "/disease", icon: Bug },
  { labelKey: "nav.recommendation", path: "/recommendation", icon: Sprout },
  { labelKey: "nav.market", path: "/market", icon: TrendingUp },
  { labelKey: "nav.analysis", path: "/analysis", icon: FlaskConical },
  { labelKey: "nav.news", path: "/news", icon: Bell },
  { labelKey: "nav.expert", path: "/consultation", icon: Headset },
  { labelKey: "nav.marketplace", path: "/marketplace", icon: Store },
  { labelKey: "nav.myListings", path: "/my-listings", icon: ShoppingBag },
  { labelKey: "nav.myFarm", path: "/my-farm", icon: BarChart3 },
];

const isServicePage = (pathname: string) =>
  serviceItems.some((item) => pathname === item.path);

const SidebarNav = ({ collapsed, onCollapse }: { collapsed: boolean; onCollapse?: () => void }) => {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <nav className="flex flex-col gap-1 p-3">
      {serviceItems.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onCollapse}
            className={cn(
              "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
              collapsed ? "justify-center p-3" : "px-3 py-2.5",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
            title={collapsed ? t(item.labelKey) : undefined}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{t(item.labelKey)}</span>}
          </Link>
        );
      })}
    </nav>
  );
};

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, setShowLanguageModal } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const showSidebar = isServicePage(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top navbar */}
      <header className="bg-card shadow-card border-b border-border sticky top-0 z-50">
        <div className="max-w-full mx-auto flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            {showSidebar && isMobile && (
              <button onClick={() => setMobileSheetOpen(true)} className="p-1.5 text-foreground">
                <Menu className="h-5 w-5" />
              </button>
            )}
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="gradient-hero rounded-lg p-1.5">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl text-foreground">{t("app.name")}</span>
            </Link>
          </div>

          {/* Dashboard link always visible */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/dashboard"
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                location.pathname === "/dashboard"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <LayoutDashboard className="h-4 w-4" />
              {t("nav.dashboard")}
            </Link>
            {/* Show service links in navbar only when NOT on a service page */}
            {!showSidebar &&
              serviceItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.labelKey)}
                  </Link>
                );
              })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowLanguageModal(true)}
              className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              {LANGUAGES.find((l) => l.code === language)?.nativeName || language}
            </button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user?.profile_picture || ""} alt={user?.name || user?.email || "User"} className="object-cover" />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.name ? user.name.charAt(0).toUpperCase() : (user?.email?.charAt(0).toUpperCase() || "U")}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2 rounded-xl shadow-lg border-border">
                <DropdownMenuLabel className="font-normal flex items-center gap-3 p-2 pb-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.profile_picture || ""} alt={user?.name || user?.email || "User"} className="object-cover" />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.name ? user.name.charAt(0).toUpperCase() : (user?.email?.charAt(0).toUpperCase() || "U")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name || "Your name"}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email || "yourname@gmail.com"}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="mx-1" />
                <DropdownMenuGroup className="py-1">
                  <DropdownMenuItem onClick={() => setShowProfileModal(true)} className="flex items-center justify-between py-2.5 px-3 cursor-pointer rounded-lg">
                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>My Profile</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-50" />
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowSettingsModal(true)} className="flex items-center justify-between py-2.5 px-3 cursor-pointer rounded-lg">
                    <div className="flex items-center gap-3">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>Settings</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-50" />
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onSelect={(e) => e.preventDefault()} 
                    className="flex items-center justify-between py-2.5 px-3 cursor-pointer rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      <span>Notification</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {notificationsEnabled ? "Allow" : "Deny"}
                      </span>
                      <Switch 
                        checked={notificationsEnabled}
                        onCheckedChange={setNotificationsEnabled}
                        className="scale-75 origin-right"
                      />
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="mx-1" />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-3 py-2.5 px-3 cursor-pointer rounded-lg text-destructive focus:bg-destructive focus:text-destructive-foreground">
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Desktop sidebar for service pages */}
        {showSidebar && !isMobile && (
          <aside
            className={cn(
              "bg-card border-r border-border flex flex-col shrink-0 transition-all duration-200 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto",
              sidebarCollapsed ? "w-16" : "w-56"
            )}
          >
            <div className="flex items-center justify-between p-3 border-b border-border">
              {!sidebarCollapsed && (
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t("nav.services") || "Services"}
                </span>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-1 rounded-md text-muted-foreground hover:bg-secondary transition-colors ml-auto"
              >
                {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
              </button>
            </div>
            <SidebarNav collapsed={sidebarCollapsed} />
          </aside>
        )}

        {/* Mobile sidebar sheet */}
        {showSidebar && isMobile && (
          <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
            <SheetContent side="left" className="w-64 p-0">
              <SheetTitle className="p-4 border-b border-border text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                {t("nav.services") || "Services"}
              </SheetTitle>
              <SidebarNav collapsed={false} onCollapse={() => setMobileSheetOpen(false)} />
            </SheetContent>
          </Sheet>
        )}

        {/* Main content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-8 overflow-x-hidden">
          {children}
        </main>
      </div>

      <UserProfileModal open={showProfileModal} onOpenChange={setShowProfileModal} />
      <UserSettingsModal open={showSettingsModal} onOpenChange={setShowSettingsModal} />
      <ChatBot />
    </div>
  );
};
