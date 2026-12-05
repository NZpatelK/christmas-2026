"use client";

/**
 * Single place where GSAP and every plugin we use is registered.
 * Import gsap & plugins from here (never straight from "gsap") so that
 * registration always happens before first use.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    MotionPathPlugin,
    SplitText,
    DrawSVGPlugin,
    MorphSVGPlugin,
    ScrambleTextPlugin,
    ScrollToPlugin,
    CustomEase,
  );

  // House eases — named so every section can share the same "feel".
  CustomEase.create("sleigh", "M0,0 C0.32,0 0.24,0.42 0.5,0.5 0.76,0.58 0.68,1 1,1");
  CustomEase.create("snowfall", "M0,0 C0.14,0 0.24,0.6 0.46,0.82 0.66,1.02 0.82,1 1,1");
  CustomEase.create("magic", "M0,0 C0.12,0.6 0.2,1.12 0.42,1.04 0.62,0.98 0.76,1 1,1");

  gsap.defaults({ ease: "power3.out", duration: 0.8 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export {
  gsap,
  ScrollTrigger,
  MotionPathPlugin,
  SplitText,
  DrawSVGPlugin,
  MorphSVGPlugin,
  ScrambleTextPlugin,
  ScrollToPlugin,
  CustomEase,
  useGSAP,
};
