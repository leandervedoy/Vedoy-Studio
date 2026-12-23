import { notFound } from "next/navigation";
import { designs } from "@/components/studio-design/designs";
import { ThemeMenu } from "@/components/studio-design/theme-menu";
import { Experience } from "@/components/studio-design/experience";
import Fjord from "@/app/comingsoon/home/page";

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
  if (id === "fjord") return <Fjord />;
  return (
    <>
      <Experience concept={id} />
      <ThemeMenu active={id} />
    </>
  );
}
