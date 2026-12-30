"use client";

import { Fragment, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type FreshOnVisitProps = { children: ReactNode };

// Next.js keeps hidden pages and their form state, so start over on each visit
export default function FreshOnVisit({ children }: FreshOnVisitProps) {
  const { bfcacheId } = useRouter();

  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
