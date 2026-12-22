import { redirect } from "next/navigation";

export default function UnderProduction() {
  redirect("/#design");
}
