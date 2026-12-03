import { Link, useLocation } from "react-router-dom";

const PARTY_LINKS = [
  { to: "/", label: "Upload" },
  { to: "/display", label: "Display" },
  { to: "/admin", label: "Admin" },
] as const;

type AppNavProps = {
  variant?: "light" | "dark";
  className?: string;
};

export function AppNav({ variant = "light", className = "" }: AppNavProps) {
  const { pathname } = useLocation();

  const base =
    variant === "dark"
      ? "ring-white/15 bg-white/5"
      : "bg-white/80 ring-navy-900/15";

  const idle =
    variant === "dark"
      ? "text-white/75 hover:bg-white/10 hover:text-white"
      : "text-navy-900 hover:bg-navy-900/5";

  const active =
    variant === "dark"
      ? "bg-white/15 text-white ring-1 ring-white/20"
      : "bg-navy-900 text-white shadow-sm";

  return (
    <nav
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl p-1 ring-1 ${base} ${className}`}
      aria-label="App sections"
    >
      {PARTY_LINKS.map(({ to, label }) => {
        const isActive =
          to === "/"
            ? pathname === "/"
            : pathname === to || pathname.startsWith(`${to}/`);

        return (
          <Link
            key={to}
            to={to}
            className={`inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold transition ${
              isActive ? active : idle
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}