import { Suspense } from "react";
import SuccessClient from "./SuccessClient";

interface Props {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { session_id } = await searchParams;
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessClient sessionId={session_id} />
    </Suspense>
  );
}
