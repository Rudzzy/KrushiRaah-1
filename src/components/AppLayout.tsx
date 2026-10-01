import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, LANGUAGES } from "@/contexts/LanguageContext";
import { ReactNode, useState } from "react";
import { Leaf, LayoutDashboard, Bug, Sprout, TrendingUp, FlaskConical, LogOut, Menu, X, Globe, PanelLeftClose, PanelLeft, Bell, Headset, Store, ShoppingBag, BarChart3, User, Settings, ChevronRight, MapPin } from "lucide-react";
import { ChatBot } from "@/components/ChatBot";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UserProfileModal } from "@/components/UserProfileModal";
import { UserSettingsModal } from "@/components/UserSettingsModal";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const serviceItems = [
  { labelKey: "nav.atlas", path: "/atlas", icon: MapPin },
  { labelKey: "nav.disease", path: "/disease", icon: Bug },
  { labelKey: "nav.recommendation", path: "/recommendation", icon: Sprout },
  { labelKey: "nav.market", path: "/market", icon: TrendingUp },
  { labelKey: "nav.analysis", path: "/analysis", icon: FlaskConical },
  { labelKey: "nav.news", path: "/news", icon: Bell },
  { labelKey: "nav.marketplace", path: "/marketplace", icon: Store },
  { labelKey: "nav.myListings", path: "/my-listings", icon: ShoppingBag },
  { labelKey: "nav.myFarm", path: "/my-farm", icon: BarChart3 },
  { labelKey: "nav.expert", path: "/consultation", icon: Headset },
];

const isServicePage = (pathname: string) =>
  serviceItems.some((item) => pathname === item.path);

const SidebarNav = ({ collapsed, onCollapse }: { collapsed: boolean; onCollapse?: () => void }) => {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <nav className="flex flex-col gap-2 p-4 relative">
      {serviceItems.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onCollapse}
            className={cn(
              "relative flex items-center gap-4 rounded-xl text-sm font-medium transition-colors z-10",
              collapsed ? "justify-center p-3" : "px-4 py-3",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
            title={collapsed ? t(item.labelKey) : undefined}
          >
            {active && (
              <motion.div
                layoutId="sidebar-active"
                className="absolute inset-0 bg-primary rounded-xl z-[-1] glow-ai"
                initial={false}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <item.icon className="h-5 w-5 shrink-0 relative z-10" />
            {!collapsed && <span className="relative z-10">{t(item.labelKey)}</span>}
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
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-primary/20 relative overflow-hidden">
      
      {/* --- Ambient Awwwards Background --- */}
      <div className="fixed inset-0 z-[-2] bg-background pointer-events-none" />
      
      {/* Floating Orbs Removed */}

      {/* Noise Texture */}
      <div className="fixed inset-0 z-[9999] pointer-events-none opacity-[0.015] dark:opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }} />
      {/* --------------------------------- */}

      {/* Top navbar */}
      <header className="bg-background/70 backdrop-blur-xl border-b border-white/5 dark:border-white/5 sticky top-0 z-50">
        <div className="max-w-full mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-6 shrink-0">
            {showSidebar && isMobile && (
              <button onClick={() => setMobileSheetOpen(true)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
                <Menu className="h-5 w-5" />
              </button>
            )}
            <Link to="/" className="flex items-center gap-3 hover-lift">
              <div className="gradient-forest rounded-xl p-2 shadow-sm">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-foreground hidden sm:block">{t("app.name")}</span>
            </Link>
          </div>

          {/* Center: Feature Tabs (Desktop) */}
          <div className="hidden lg:flex flex-1 min-w-0 mx-4 relative overflow-hidden">
            <nav className="flex items-center justify-start gap-1 w-full overflow-x-auto no-scrollbar mask-horizontal px-4 pb-2 -mb-2">
            <Link
              to="/dashboard"
              className={cn(
                "relative flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0",
                location.pathname === "/dashboard" ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              {location.pathname === "/dashboard" && (
                <motion.div
                  layoutId="navbar-active"
                  className="absolute inset-0 bg-primary rounded-full z-[-1] glow-ai"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <LayoutDashboard className="h-4 w-4" />
              <span>{t("nav.dashboard")}</span>
            </Link>
            
            {serviceItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "relative flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  )}
                  title={t(item.labelKey)}
                >
                  {active && (
                    <motion.div
                      layoutId="navbar-active"
                      className="absolute inset-0 bg-primary rounded-full z-[-1] glow-ai"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <item.icon className="h-4 w-4" />
                  <span>{t(item.labelKey)}</span>
                </Link>
              );
            })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
                      <span>{t("nav.myProfile")}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-50" />
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowSettingsModal(true)} className="flex items-center justify-between py-2.5 px-3 cursor-pointer rounded-lg">
                    <div className="flex items-center gap-3">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>{t("nav.settings")}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-50" />
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onSelect={(e) => e.preventDefault()} 
                    className="flex items-center justify-between py-2.5 px-3 cursor-pointer rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      <span>{t("nav.notification")}</span>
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
                  <span>{t("nav.logOut")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Mobile sidebar sheet only */}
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
        <main className="flex-1 w-full flex flex-col relative">
          {children}
        </main>
      </div>

      <UserProfileModal open={showProfileModal} onOpenChange={setShowProfileModal} />
      <UserSettingsModal open={showSettingsModal} onOpenChange={setShowSettingsModal} />
      <ChatBot />
    </div>
  );
};
