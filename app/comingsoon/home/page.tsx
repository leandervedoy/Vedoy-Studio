import { StudioHome } from "@/app/(marketing)/studio-home";
import MarketingLayout from "@/app/(marketing)/layout";

export const metadata = { title: "Fjord – Vedøy Studio", robots: { index: false } };

export default function ComingSoonHome() {
  return (
    <MarketingLayout>
      <StudioHome theme="fjord" />
    </MarketingLayout>
  );
}
