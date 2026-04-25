import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTheme } from "../context/theme";

const NAV = [
  {
    to: "/",
    label: "Overview",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    to: "/devices",
    label: "Devices",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="3" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M5 12v1.5M11 12v1.5M3.5 13.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: "/alerts",
    label: "Alerts",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 2a4.5 4.5 0 0 1 4.5 4.5c0 2.5.8 3.5 1.5 4.5H2c.7-1 1.5-2 1.5-4.5A4.5 4.5 0 0 1 8 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6.5 11c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: "/register",
    label: "Register",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
];

// ── icons for bottom toolbar ─────────────────────────────────
const SunIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <circle cx="6.5" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="1.3" />
    <path d="M6.5 1v1.5M6.5 10.5V12M1 6.5h1.5M10.5 6.5H12M2.64 2.64l1.06 1.06M9.3 9.3l1.06 1.06M9.3 3.7 8.24 4.76M3.7 9.3 2.64 10.36" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
const MoonIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M11 8A5 5 0 0 1 5 2a5.5 5.5 0 1 0 6 6Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex-1 space-y-0.5 px-2 py-3">
      {NAV.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium transition-colors",
              isActive
                ? "bg-[var(--nav-active-bg)] text-sage"
                : "text-c-soft hover:bg-c-subtle hover:text-c-text",
            ].join(" ")
          }
        >
          <span className="shrink-0">{icon}</span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Close drawer on route change
  useEffect(() => { setOpen(false); }, [location.pathname]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* ── mobile top bar ───────────────────────────────────── */}
      <header
        className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b bg-[var(--sidebar-bg)] px-4 md:hidden"
        style={{ borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-c-text">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2.5" fill="var(--bg-panel)" />
              <circle cx="7" cy="7" r="5.5" stroke="var(--bg-panel)" strokeWidth="1.2" />
            </svg>
          </div>
          <p className="text-[13px] font-semibold text-c-text">In One Touch</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded-md text-c-soft transition-colors hover:bg-c-subtle hover:text-c-text"
          aria-label="Open menu"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      {/* ── drawer backdrop ──────────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── slide-in drawer ──────────────────────────────────── */}
      <div
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col border-r bg-[var(--sidebar-bg)] transition-transform duration-200 md:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        style={{ borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-c-text">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="2.5" fill="var(--bg-panel)" />
                <circle cx="7" cy="7" r="5.5" stroke="var(--bg-panel)" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold leading-none text-c-text">In One Touch</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.3em] text-c-soft">Environmental IoT</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-c-soft transition-colors hover:bg-c-subtle hover:text-c-text"
            aria-label="Close menu"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="mx-4 h-px bg-c-border" />
        <NavItems onNavigate={() => setOpen(false)} />
        <div className="mx-4 h-px bg-c-border" />
        <div className="px-4 pb-5 pt-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-md px-2.5 py-1.5 font-mono text-[10px] text-c-soft transition-colors hover:bg-c-subtle hover:text-c-text"
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </div>

      {/* ── desktop sidebar (md+) ───────────────────────────── */}
      <aside
        className="sticky top-0 hidden h-screen w-[190px] shrink-0 flex-col border-r bg-[var(--sidebar-bg)] md:flex"
        style={{ borderColor: "var(--sidebar-border)" }}
      >
        <div className="px-5 pb-4 pt-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-c-text">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="2.5" fill="var(--bg-panel)" />
                <circle cx="7" cy="7" r="5.5" stroke="var(--bg-panel)" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold leading-none text-c-text">In One Touch</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.3em] text-c-soft">Environmental IoT</p>
            </div>
          </div>
        </div>

        <div className="mx-4 h-px bg-c-border" />

        <NavItems />

        <div className="mx-4 h-px bg-c-border" />

        <div className="px-4 pb-5 pt-4">
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to light" : "Switch to dark"}
            className="flex items-center gap-2 rounded-md px-2.5 py-1.5 font-mono text-[10px] text-c-soft transition-colors hover:bg-c-subtle hover:text-c-text"
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </aside>
    </>
  );
}
