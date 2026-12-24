"use client";
import {
  House,
  Books,
  BookmarkSimple,
  ChartLineUp,
  UserFocus,
} from "@phosphor-icons/react/dist/ssr";

const tabs = [
  { href: "/", label: "学习首页", Icon: House },
  { href: "/#training", label: "专项训练", Icon: Books },
  { href: "/#review", label: "错题本", Icon: BookmarkSimple },
  { href: "/#report", label: "学习报告", Icon: ChartLineUp },
];
export function Brand() {
  return (
    <a className="cet-brand" href="#home">
      <img src="./favicon.svg" width="39" height="39" alt="" />
      四级智学
    </a>
  );
}
export default function Nav({
  active,
  count = 0,
  onProfile,
}: {
  active: string;
  count?: number;
  onProfile: ()=>void;
}) {

  return (
    <header className="study-header">
      <div className="study-wrap">
        <Brand />
        <nav aria-label="备考导航">
          {tabs.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href === "/" ? "#home" : href.slice(1)}
              aria-current={href === active ? "page" : undefined}
            >
              <Icon weight={href === active ? "fill" : "regular"} size={20} />
              <span>{label}</span>
              {href === "/#review" && count > 0 && <sup>{count}</sup>}
            </a>
          ))}
        </nav>
        <button className="pref-open" onClick={onProfile}><UserFocus size={20}/>备考画像</button>
      </div>
    </header>
  );
}
