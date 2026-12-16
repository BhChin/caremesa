/*
 * The one place GSAP plugins are registered. Import gsap, ScrollTrigger and useGSAP from here,
 * never from the packages directly, so registration always happens first.
 * Only client components import this module.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

if (typeof window !== "undefined") {
  // Mobile URL bars resize the viewport on scroll; refreshing pins on that makes them jump.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, useGSAP };
