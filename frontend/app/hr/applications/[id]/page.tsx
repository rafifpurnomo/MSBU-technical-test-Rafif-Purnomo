import { Suspense } from "react";
import HrApplicationDetailClient from "./HrApplicationDetailClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8">Loading detail...</div>}>
      <HrApplicationDetailClient />
    </Suspense>
  );
}