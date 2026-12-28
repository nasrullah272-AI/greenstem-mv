import { Fragment } from "react";
import { IDENTITY } from "@/lib/identity";

/** The gold tagline. Each phrase stays whole, so that a line never ends in "AI-". */
export default function Tagline({ className = "" }: { className?: string }) {
  return (
    <p className={`text-balance font-bold text-sun ${className}`} data-tagline>
      {IDENTITY.tagline.split(" ").map((phrase) => (
        <Fragment key={phrase}>
          <span className="whitespace-nowrap">{phrase}</span>{" "}
        </Fragment>
      ))}
    </p>
  );
}
