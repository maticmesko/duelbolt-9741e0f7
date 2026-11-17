/* eslint-disable */
// AUTO-GENERATED from the prototype markup by scripts/tpl2jsx.mjs. Same DOM, class names and SVGs.
import { Fragment } from "react";
import { css, s } from "./runtime";

export function InterestsView({ V }: { V: any }) {
  return (<><div className="scrim"><div className="sheet sheet-int" role="dialog" aria-modal="true" aria-labelledby="bb-int-t"><h2 className="sh-t" id="bb-int-t">{"What are you into?"}</h2>{" "}<p className="sh-p">{"Follow at least 3 topics. Play picks from these, and you can change them any time."}</p>{" "}<div className="itiles">{(V.interestTiles || []).map((it2: any, i67: number) => <Fragment key={i67}><button className={it2?.cls} onClick={it2?.pick} aria-pressed={it2?.on}><span className="it-art"><svg className="illu" viewBox="0 0 100 100" aria-hidden="true">{(it2?.illu || []).map((ip: any, i68: number) => <Fragment key={i68}><path d={ip?.d} fill={ip?.f} stroke={ip?.s} strokeWidth={ip?.w} strokeLinecap="round" strokeLinejoin="round" /></Fragment>)}</svg><span className="it-chk" aria-hidden="true"></span></span><b>{s(it2?.name)}</b><span>{s(it2?.cat)}</span></button></Fragment>)}</div>{" "}<div className="ex-act"><button className="btn btn-p" onClick={V.finishInterests} disabled={V.intCant}>{s(V.intLabel)}</button></div></div></div></>);
}
