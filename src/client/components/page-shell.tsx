import { cn } from "@/lib/utils";
import { UserNav } from "./auth/user-nav";
import { useAuth } from "../hooks/use-auth";

/**
 * The page toolbar and the pane under it.
 *
 * The band is 56px with a rule beneath it — the same height as the sidebar's
 * brand row, so the two bottoms form one continuous line across the shell.
 * It sits OUTSIDE the scroll container: the title and the page's one action
 * stay put while the content moves, which is what makes a long table readable
 * (DESIGN.md → Layout, "The shell").
 *
 * Row one is identity: the title, then the count or period as quiet meta.
 * The right side is for the page's actions, and only the last of them is ink.
 */
export function PageShell({
  title,
  meta,
  actions,
  width = "max-w-7xl",
  children,
}: {
  title: React.ReactNode;
  /** The count or period this page is showing — `3 properties · 5 units`. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  width?: string;
  children: React.ReactNode;
}) {
const { user } = useAuth();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card/60 px-4 py-2 backdrop-blur-sm sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {!user && (
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-sm">
                <span className="text-sm">✦</span>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-bold text-sm tracking-tight text-foreground leading-none">Nestara AI</span>
                <span className="text-[10px] text-muted-foreground leading-tight">Verified Smart Rentals</span>
              </div>
              <div className="h-4 w-px bg-border/80 mx-1 hidden sm:block" />
            </div>
          )}
          <h1 className="min-w-0 truncate text-base font-semibold leading-tight tracking-[-0.01em] sm:text-[1.375rem]">
            {title}
          </h1>
          {meta ? (
            <div className="hidden md:block min-w-0 flex-1 truncate text-sm text-muted-foreground">{meta}</div>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {actions && <div className="hidden sm:block h-4 w-px bg-border my-auto mx-0.5" />}
          <UserNav />
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-auto">
        <div className={cn("mx-auto w-full space-y-6 p-6", width)}>{children}</div>
      </div>
    </div>
  );
}
