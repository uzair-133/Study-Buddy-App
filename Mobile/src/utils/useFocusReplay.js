import { useEffect, useRef, useState } from "react";

// Returns a counter that increases every time the screen gains focus.
// Pass it to <FadeInView trigger={...}> so entrance animations replay
// whenever the user navigates back to the screen (like AOS on page load).
export default function useFocusReplay(navigation) {
  const [focusCount, setFocusCount] = useState(0);
  const isFirstFocus = useRef(true);

  useEffect(() => {
    if (!navigation?.addListener) return undefined;
    const unsubscribe = navigation.addListener("focus", () => {
      // First focus = initial mount, which already animates
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      setFocusCount((c) => c + 1);
    });
    return unsubscribe;
  }, [navigation]);

  return focusCount;
}
