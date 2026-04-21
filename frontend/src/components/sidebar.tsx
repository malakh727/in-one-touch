import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Overview" },
  { to: "/devices", label: "Devices" },
  { to: "/register", label: "Register" }
];

export function Sidebar() {
  return (
    <aside className="flex h-full min-h-[620px] flex-col justify-between rounded-[10px] border border-[#d6d1c4] bg-white p-4 shadow-[0_18px_40px_rgba(50,40,28,0.05)]">
      <div className="space-y-8">
        <div>
          <div className="mb-6 h-10 w-10 rounded-full bg-[#191919] text-center text-lg leading-10 text-white">
            •
          </div>
        </div>

        <nav className="space-y-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                [
                  "block rounded-full px-3 py-2 text-center font-mono text-[10px] uppercase tracking-[0.28em] transition",
                  isActive
                    ? "bg-sage text-white"
                    : "bg-[#f8f6f1] text-[#8a7e6a] hover:bg-[#efe9de]"
                ].join(" ")
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3">
        <div className="h-2 rounded-full bg-[#e7e0d4]" />
        <div className="h-2 rounded-full bg-[#e7e0d4]" />
        <div className="h-2 rounded-full bg-sage" />
        <div className="h-2 rounded-full bg-[#e7e0d4]" />
      </div>
    </aside>
  );
}
