import { useEffect, useState } from "react";
import template from "@/assets/poster_official_route_1755.png.asset.json";
import { POSTER_FONT, POSTER_H, POSTER_W } from "@/lib/poster";

type State =
  | { status: "loading" }
  | { status: "ready"; img: HTMLImageElement }
  | { status: "error"; message: string };

/** Loads the poster template and the Gujarati font, and checks the template's real pixel size. */
export function usePosterTemplate(): State {
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = async () => {
      if (img.naturalWidth !== POSTER_W || img.naturalHeight !== POSTER_H) {
        if (alive)
          setState({
            status: "error",
            message: `Poster template has unexpected size ${img.naturalWidth}×${img.naturalHeight}.`,
          });
        return;
      }
      try {
        await Promise.all([
          document.fonts.load(`800 40px ${POSTER_FONT}`, "ધવલ પટેલ Name"),
          document.fonts.load(`600 28px ${POSTER_FONT}`, "કડી Kadi"),
        ]);
        await document.fonts.ready;
      } catch {
        if (alive)
          setState({
            status: "error",
            message: "The poster font could not be loaded. Check your connection and reload.",
          });
        return;
      }
      if (alive) setState({ status: "ready", img });
    };
    img.onerror = () =>
      alive &&
      setState({
        status: "error",
        message: "Poster could not be loaded. Check your connection and reload.",
      });
    img.src = template.url;
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
