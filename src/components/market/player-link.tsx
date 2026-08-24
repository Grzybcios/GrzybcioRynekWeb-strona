import Link from "next/link";
import { cn } from "@/lib/utils";

export function PlayerLink({
  username,
  className,
}: {
  username: string;
  className?: string;
}) {
  return (
    <Link
      href={`/market/player/${encodeURIComponent(username)}`}
      className={cn("hover:text-foreground hover:underline", className)}
    >
      {username}
    </Link>
  );
}
