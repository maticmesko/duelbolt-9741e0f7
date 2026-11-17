/* eslint-disable */
// AUTO-GENERATED from the prototype markup by scripts/tpl2jsx.mjs. Same DOM, class names and SVGs.
import { Fragment } from "react";
import { css, s } from "./runtime";

export function ReportView({ V }: { V: any }) {
  return (<><div className="scrim"><div className="sheet sheet-exit" role="dialog" aria-modal="true" aria-labelledby="bb-rep-t"><h2 className="sh-t" id="bb-rep-t">{"What’s wrong with it?"}</h2><p className="sh-p">{"“"}{s(V.rpt?.q)}{"”"}</p>{" "}<div className="reasons">{(V.reasons || []).map((rs: any, i69: number) => <Fragment key={i69}><button className={rs?.cls} onClick={rs?.pick} aria-pressed={rs?.on}>{s(rs?.label)}</button></Fragment>)}</div>{" "}<div className="ex-act"><button className="btn btn-s" onClick={V.closeReport}>{"Cancel"}</button><button className="btn btn-p" onClick={V.sendReport} disabled={V.rpt?.cantSend}>{"Send report"}</button></div></div></div></>);
}
