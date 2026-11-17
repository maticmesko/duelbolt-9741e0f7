/* eslint-disable */
// AUTO-GENERATED from the prototype markup by scripts/tpl2jsx.mjs. Same DOM, class names and SVGs.
import { Fragment } from "react";
import { css, s } from "./runtime";

export function LevelUpView({ V }: { V: any }) {
  return (<><div className="scrim scrim-lv"><div className="lvl-up" role="dialog" aria-modal="true" aria-labelledby="tw-lv-t"><span className="lv-k">{"Level up!"}</span>{" "}<span className="lv-n" id="tw-lv-t">{s(V.lv?.level)}</span>{" "}<span className="lv-r">{s(V.lv?.reward)}</span>{" "}<button className="btn btn-p btn-big" onClick={V.closeLevelUp}>{"Nice!"}</button>{" "}<button className="btn btn-g" onClick={V.storyLevel}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>{"Share to Story"}</button></div></div></>);
}
