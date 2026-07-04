import { redirect } from "next/navigation";
import { HOME_PATH } from "@/config/nav";

// Legacy path — the landing is the Employees grid.
export default function DashboardPage() {
  redirect(HOME_PATH);
}
