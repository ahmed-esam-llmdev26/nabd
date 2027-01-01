"use client";

import { usePathname } from "next/navigation";
import { IconFeed, IconSearch, IconTag } from "./Icons";

const items = [
  { href: "/", key: "feed" as const, Icon: IconFeed },
  { href: "/tags", key: "tags" as const, Icon: IconTag },
  { href: "/search", key: "search" as const, Icon: IconSearch },
];

export default function Nav({ labels }: { labels: { feed: string; tags: string; search: string } }) {
  const pathname = usePathname() || "/";
  return (
    <nav className="sidenav">
      {items.map(({ href, key, Icon }) => {
        const on = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <a key={href} href={href} className={on ? "on" : ""}>
            <Icon />
            {labels[key]}
          </a>
        );
      })}
    </nav>
  );
}

export function BottomNav({ labels }: { labels: { feed: string; tags: string; search: string } }) {
  const pathname = usePathname() || "/";
  return (
    <nav className="bottomnav">
      {items.map(({ href, key, Icon }) => {
        const on = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <a key={href} href={href} className={on ? "on" : ""}>
            <Icon />
            <span>{labels[key]}</span>
          </a>
        );
      })}
    </nav>
  );
}
