"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Gem,
  FolderTree,
  Mail,
  LogOut,
  Menu,
  X,
  Sparkles,
  Lock,
  Globe,
  Database,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSupabase, setIsSupabase] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    const supabaseConfigured =
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project-id.supabase.co" &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "your-supabase-anon-key";

    setIsSupabase(!!supabaseConfigured);

    if (supabaseConfigured) {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user && !isLoginPage) {
          router.push("/admin/login");
        } else {
          setUserEmail(user?.email || null);
        }
        setLoading(false);
      });
    } else {
      // Local bypass with login protection
      const isLocalLoggedIn = typeof window !== "undefined" ? localStorage.getItem("farella_admin_logged_in") === "true" : false;
      if (!isLocalLoggedIn && !isLoginPage) {
        router.push("/admin/login");
      } else {
        setUserEmail("fareeda@ferella.com");
      }
      setLoading(false);
    }
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    if (isSupabase) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("farella_admin_logged_in");
    }
    router.push("/admin/login");
  };

  const navItems = [
    { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", href: "/admin/products", icon: Gem },
    { name: "Categories", href: "/admin/categories", icon: FolderTree },
    { name: "Enquiries", href: "/admin/enquiries", icon: Mail },
  ];

  if (loading && !isLoginPage) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center text-luxury-gold">
        Verifying session...
      </div>
    );
  }

  // Login page layout (no sidebar)
  if (isLoginPage) {
    return <div className="min-h-screen bg-luxury-black">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-luxury-black flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-luxury-dark border-r luxury-border shrink-0 justify-between">
        <div className="flex flex-col flex-1">
          {/* Logo / Brand */}
          <div className="p-6 border-b luxury-border flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center text-luxury-gold">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="font-serif text-base text-luxury-text font-semibold">Maison Farella</h2>
              <p className="text-[10px] tracking-widest text-luxury-gold uppercase font-bold">Admin Panel</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded text-sm transition-all duration-300 ${
                    isActive
                      ? "bg-luxury-gold text-luxury-black font-semibold shadow-lg shadow-luxury-gold/5"
                      : "text-luxury-muted hover:text-luxury-text hover:bg-luxury-grey"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info / Logout */}
        <div className="p-4 border-t luxury-border space-y-4 bg-luxury-black/30">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-luxury-grey border border-luxury-grey/80 flex items-center justify-center text-xs font-bold text-luxury-text uppercase">
              {userEmail ? userEmail.substring(0, 2) : "AD"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs text-luxury-text font-medium truncate">{userEmail}</p>
              <span className="text-[9px] tracking-wider text-luxury-gold uppercase font-bold flex items-center gap-1">
                {isSupabase ? (
                  <>
                    <Database size={8} />
                    <span>Supabase Connect</span>
                  </>
                ) : (
                  <>
                    <Lock size={8} />
                    <span>Demo Mode (Local)</span>
                  </>
                )}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded text-xs text-red-400 hover:text-red-300 hover:bg-red-500/5 border border-red-500/10 transition-colors"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between p-4 bg-luxury-dark border-b luxury-border">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-luxury-text p-1.5 rounded hover:bg-luxury-grey"
            >
              <Menu size={22} />
            </button>
            <span className="font-serif text-md text-luxury-text">Maison Farella</span>
          </div>

          <span className="text-[9px] tracking-wider text-luxury-gold uppercase font-bold px-2 py-0.5 rounded border border-luxury-gold/20 bg-luxury-gold/5">
            {isSupabase ? "Supabase" : "Local Db"}
          </span>
        </header>

        {/* Content Pane */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10">{children}</main>
      </div>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/60 backdrop-blur-sm">
          {/* Drawer Panel */}
          <div className="w-72 h-full bg-luxury-dark border-r luxury-border flex flex-col justify-between p-6 animate-fade-in">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-luxury-grey/60">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center text-luxury-gold">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h2 className="font-serif text-md text-luxury-text">Maison Farella</h2>
                    <p className="text-[9px] text-luxury-gold uppercase tracking-wider">Admin Panel</p>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-luxury-text p-1 rounded hover:bg-luxury-grey"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Links */}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded text-sm transition-all duration-300 ${
                        isActive
                          ? "bg-luxury-gold text-luxury-black font-semibold"
                          : "text-luxury-muted hover:text-luxury-text hover:bg-luxury-grey"
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Footer */}
            <div className="space-y-4 pt-6 border-t border-luxury-grey/60">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-luxury-grey border border-luxury-grey/80 flex items-center justify-center text-xs font-bold text-luxury-text uppercase">
                  {userEmail ? userEmail.substring(0, 2) : "AD"}
                </div>
                <div>
                  <p className="text-xs text-luxury-text font-medium truncate max-w-[150px]">{userEmail}</p>
                  <span className="text-[9px] tracking-wider text-luxury-gold uppercase font-bold">
                    {isSupabase ? "Supabase Connect" : "Demo Mode"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded text-xs text-red-400 hover:text-red-300 hover:bg-red-500/5 border border-red-500/10 transition-colors"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
