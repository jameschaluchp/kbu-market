import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return <section className="panel space-y-4 p-7 sm:p-12">
    <h1>Find it on campus</h1>
    <p className="max-w-lg text-muted-foreground">Buy, bid on, or pass along second-hand finds at Kasem Bundit University.</p>
    <Link className={buttonVariants()} href="/signup">Join KBU Market</Link>
  </section>;
}
