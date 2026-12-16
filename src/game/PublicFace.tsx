// @ts-nocheck
// The avatar on the public profile page (/u/<name>): the game's own face drawing, loaded in the browser only.
import * as React from "react";
import { publicArt } from "./Game";

export default function PublicFace({ look, name, country }) {
  const a = publicArt(look, name, country), f = a.face;
  return (
    <span className={`av av-xl ${a.avCls}`} aria-hidden="true">
      <svg className="face" viewBox="6 9 88 88" aria-hidden="true">
        <path d={f.hairB} style={{ fill: f.hc }} /><path d={f.head} style={{ fill: f.skin }} /><path className="fz-ink" d={f.ink} /><path className="fz-line" d={f.line} />
        <path d={f.hairF} style={{ fill: f.hc }} /><path d={f.accF} style={{ fill: f.ac }} /><path className="fz-acc" d={f.accS} />
      </svg>
    </span>
  );
}
export function PublicFlag({ country }) {
  const a = publicArt(null, "", country);
  return <span className="flag" style={{ background: a.flag }} title={a.country}></span>;
}
