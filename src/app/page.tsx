import { redirect } from "next/navigation";
import { HOME_PATH } from "@/config/nav";

// Send visitors into the app; middleware bounces to /sign-in if unauthenticated.
export default function HomePage() {
  redirect(HOME_PATH);
}
