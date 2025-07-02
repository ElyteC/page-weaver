import { useState, useEffect } from "react";

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  // Default to false on the server and on the initial client render.
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // This code only runs on the client, after the component has mounted.
    const checkDevice = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    // Run the check once on mount
    checkDevice();

    // Add event listener for window resize
    window.addEventListener("resize", checkDevice);

    // Clean up the event listener when the component unmounts
    return () => window.removeEventListener("resize", checkDevice);
  }, []); // The empty dependency array ensures this effect runs only once on mount.

  return isMobile;
}
