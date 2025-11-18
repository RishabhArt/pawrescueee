import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, Menu, X, AlertTriangle, Users, Search, Settings, MapPin, LogIn, User, LogOut, Camera, Bell, Home, Filter, PawPrint, FileText, DollarSign, Package, Calculator, Navigation2, BookmarkPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authClient, useSession, clearBearerToken } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

// Page features for dropdown menus with section IDs
const pageFeatures = {
  "/": [
    { label: "Hero & Stats", icon: Home, sectionId: "hero" },
    { label: "How It Works", icon: FileText, sectionId: "features" },
    { label: "Quick Actions", icon: AlertTriangle, sectionId: "quick-actions" },
  ],
  "/adopt": [
    { label: "Browse Pets", icon: Search, sectionId: "browse-pets" },
    { label: "Filter & Search", icon: Filter, sectionId: "filters" },
    { label: "Pet Profiles", icon: PawPrint, sectionId: "pet-list" },
    { label: "Cost Calculator", icon: Calculator, sectionId: "cost-calculator" },
  ],
  "/report": [
    { label: "Report Form", icon: FileText, sectionId: "report-form" },
    { label: "Upload Photos", icon: Camera, sectionId: "photo-upload" },
    { label: "Track Reports", icon: MapPin, sectionId: "track-reports" },
  ],
  "/live-map": [
    { label: "City Selection", icon: MapPin, sectionId: "city-selector" },
    { label: "NGO Locations", icon: Users, sectionId: "ngo-list" },
    { label: "Directions", icon: Navigation2, sectionId: "map-view" },
    { label: "Save & Share", icon: BookmarkPlus, sectionId: "actions" },
  ],
  "/favorites": [
    { label: "Saved Pets", icon: Heart, sectionId: "saved-pets" },
    { label: "Adoption List", icon: PawPrint, sectionId: "adoption-list" },
  ],
  "/ngo-dashboard": [
    { label: "Rescue Reports", icon: AlertTriangle, tab: "reports" },
    { label: "Our Animals", icon: PawPrint, tab: "animals" },
    { label: "Adoptions", icon: Package, tab: "adoptions" },
    { label: "Team", icon: Users, tab: "team" },
    { label: "Pet Rehoming", icon: Home, tab: "rehoming" },
    { label: "Donations", icon: DollarSign, tab: "donations" },
  ],
};

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending, refetch } = useSession();

  const handleFeatureClick = (path: string, sectionId?: string, tab?: string) => {
    setHoveredItem(null);
    
    if (tab) {
      navigate(`${path}?tab=${tab}`);
      return;
    }
    
    if (location.pathname === path && sectionId) {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      navigate(path);
      setTimeout(() => {
        if (sectionId) {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }, 300);
    }
  };

  const handleSignOut = async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("Failed to sign out");
    } else {
      clearBearerToken();
      await refetch();
      toast.success("Signed out successfully!");
      navigate("/");
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/adopt", label: "Find Pet", icon: Search },
    { path: "/report", label: "Report", icon: AlertTriangle },
    { path: "/live-map", label: "Live Map", icon: MapPin },
    { path: "/favorites", label: "Favorites", icon: Heart },
    { path: "/ngo-dashboard", label: "NGO Portal", icon: Users },
  ];

  const profileItems = [
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <Link to="/" className="flex items-center space-x-2 group flex-shrink-0">
            <div className="relative">
              <img 
                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/ac68c699-50dc-4969-948e-c865aa87c2ee/generated_images/modern-creative-logo-design-for-pawrescu-f2a064f4-20251101070545.jpg" 
                alt="PawRescue Logo" 
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain group-hover:opacity-80 transition-opacity"
              />
            </div>
            <span className="font-bold text-base sm:text-lg md:text-xl text-primary">PawRescue</span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <div
                key={path}
                className="relative"
                onMouseEnter={() => setHoveredItem(path)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <Link
                  to={path}
                  className={cn(
                    "flex flex-col items-center px-2 lg:px-3 py-1.5 rounded-xl text-[10px] font-medium transition-all whitespace-nowrap",
                    "hover:bg-primary/10 hover:text-primary",
                    isActive(path)
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 mb-0.5" />
                  <span className="text-[10px]">{label}</span>
                </Link>
                
                {hoveredItem === path && pageFeatures[path] && (
                  <div className="absolute left-0 top-full pt-2 z-50 animate-in fade-in-0 zoom-in-95">
                    <div className="bg-card border rounded-xl shadow-lg p-4 min-w-[220px]">
                      <h3 className="text-xs font-semibold text-foreground mb-3 px-2">
                        Features on this page
                      </h3>
                      <div className="space-y-1">
                        {pageFeatures[path].map((feature, idx) => {
                          const FeatureIcon = feature.icon;
                          return (
                            <button
                              key={idx}
                              onClick={() => handleFeatureClick(path, feature.sectionId, feature.tab)}
                              className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-muted/50 transition-colors text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <FeatureIcon className="h-5 w-5" />
                              <span>{feature.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-2 lg:space-x-3 flex-shrink-0">
            {profileItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={cn(
                  "flex items-center p-2 rounded-lg text-sm font-medium transition-all",
                  "hover:bg-muted",
                  isActive(path) ? "bg-muted text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </Link>
            ))}

            {!isPending && session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 lg:h-10 lg:w-10 rounded-full">
                    <Avatar className="h-9 w-9 lg:h-10 lg:w-10 border-2 border-primary/20">
                      <AvatarImage src={session.user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`} alt={session.user.name} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {session.user.name?.charAt(0).toUpperCase() || session.user.email?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{session.user.name || "User"}</p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {session.user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>View Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                    <Camera className="mr-2 h-4 w-4" />
                    <span>Change Picture</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/settings")} className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                    <Bell className="mr-2 h-4 w-4" />
                    <span>Notifications</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button size="sm" variant="default" asChild className="h-9">
                <Link to="/login">
                  <LogIn className="h-4 w-4 mr-1.5" />
                  <span className="hidden lg:inline">Sign In</span>
                </Link>
              </Button>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden py-3 space-y-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  isActive(path)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                <Icon className="h-4 w-4 mr-3 flex-shrink-0" />
                <span className="truncate">{label}</span>
              </Link>
            ))}
            
            <div className="pt-2 border-t">
              {!isPending && session?.user ? (
                <div className="space-y-1">
                  <div className="flex items-center px-3 py-2">
                    <Avatar className="h-8 w-8 mr-3 flex-shrink-0">
                      <AvatarImage src={session.user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`} alt={session.user.name} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {session.user.name?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{session.user.name || "User"}</p>
                      <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted"
                  >
                    <User className="h-4 w-4 mr-3 flex-shrink-0" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted"
                  >
                    <Settings className="h-4 w-4 mr-3 flex-shrink-0" />
                    <span>Settings</span>
                  </Link>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleSignOut();
                    }}
                    className="w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-muted"
                  >
                    <LogOut className="h-4 w-4 mr-3 flex-shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium bg-primary text-primary-foreground"
                >
                  <LogIn className="h-4 w-4 mr-3 flex-shrink-0" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;