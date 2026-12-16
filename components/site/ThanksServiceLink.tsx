"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { serviceById, serviceHref } from "@/lib/site";

/** Link to the service the visitor asked about (?service=<id>), or to all services. */
export function ThanksServiceLink() {
  const [service, setService] = useState<ReturnType<typeof serviceById>>(undefined);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the query string is only readable after hydration
    setService(serviceById(new URLSearchParams(location.search).get("service") ?? ""));
  }, []);
  const href = service ? serviceHref(service) : "/#services";
  return (
    <Link href={href} className="text-link text-deep">
      {service ? `Read more about ${service.name.toLowerCase()}` : "Read more about our services"}
    </Link>
  );
}

export default ThanksServiceLink;
