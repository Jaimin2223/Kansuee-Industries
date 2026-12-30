import { redirect } from "next/navigation";
import { aboutHome } from "@/data/about-pages";

// Each About Us topic has its own page. Older links to /about-us open the first one.
export default function Page() {
  redirect(aboutHome);
}
