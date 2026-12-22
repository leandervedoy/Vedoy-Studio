import { redirect } from "next/navigation";
import { designs } from "@/components/studio-design/designs";

export default async function ComingSoon({
  searchParams,
}: {
  searchParams: Promise<{ concept?: string | string[] }>;
}) {
  const { concept } = await searchParams;
  const target = designs.find((item) => item.id === concept);
  redirect(target ? "/design/" + target.id : "/#design");
}
