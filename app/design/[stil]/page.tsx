import { notFound } from "next/navigation";
import { designs } from "@/components/studio-design/designs";
import { StudioHome } from "@/app/(marketing)/studio-home";
import MarketingLayout from "@/app/(marketing)/layout";

type Props = { params: Promise<{ stil: string }> };

async function getStyle({ params }: Props) {
  const { stil } = await params;
  const design = designs.find((item) => item.id === stil);
  // Panorama has its own route with the regular marketing layout and booking.
  if (!design || design.id === "panorama") notFound();
  return design;
}

export async function generateMetadata(props: Props) {
  const design = await getStyle(props);
  return {
    title: design.name + " – designdemo",
    description: design.description,
    robots: { index: false },
  };
}

export default async function DesignDemo(props: Props) {
  const { id } = await getStyle(props);
  return (
    <MarketingLayout>
      <StudioHome theme={id} />
    </MarketingLayout>
  );
}
