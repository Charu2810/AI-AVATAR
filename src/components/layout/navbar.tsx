"use client";

import Link from "next/link";
import { GraduationCap, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { theme, setTheme } = useTheme();

  return (
    <nav className="fixed top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="px-3 py-3 lg:px-5 lg:pl-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start rtl:justify-end">
            <button
              data-drawer-target="logo-sidebar"
              data-drawer-toggle="logo-sidebar"
              aria-controls="logo-sidebar"
              type="button"
              className="inline-flex items-center rounded-lg p-2 text-sm text-muted-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-muted sm:hidden"
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="ms-2 md:me-24 flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-primary" />
              <span className="self-center whitespace-nowrap text-xl font-semibold sm:text-2xl">
                TeachAI
              </span>
            </Link>
          </div>
          <div className="flex items-center">
            <div className="ms-3 flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              >
                <span className="sr-only">Toggle theme</span>
                {/* A simple placeholder for now. We can add Sun/Moon icons later */}
                {theme === 'light' ? '🌙' : '☀️'}
              </Button>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                C
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
