import { useLocation } from "react-router-dom";
import { Hammer } from "lucide-react";
import { EmptyState } from "../../components/app/EmptyState";
import { navItems } from "../../config/navigation";

/** Honest placeholder: says what the page will do and when, instead of faking data. */
export default function ComingSoon() {
  const { pathname } = useLocation();
  const item = navItems.find((n) => n.path === pathname);
  const Icon = item?.icon ?? Hammer;
  return (
    <div className="glass rounded-2xl">
      <EmptyState icon={Icon} title={`${item?.label ?? "This page"} isn't available yet`} text={`${item?.blurb ?? ""} Planned for ${item?.milestone ?? "a later milestone"}.`} />
    </div>
  );
}