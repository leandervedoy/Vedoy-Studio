import { CustomerWorkRequest } from "@/components/customer-work-request";
import "@/app/growth-work.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Send inn et behov · Vedøy Growth", robots: { index: false, follow: false } };

export default async function CustomerRequestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CustomerWorkRequest token={token} />;
}
