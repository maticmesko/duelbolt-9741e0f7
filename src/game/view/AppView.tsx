/* eslint-disable */
// AUTO-GENERATED from the prototype markup by scripts/tpl2jsx.mjs. Same DOM, class names and SVGs.
import { Fragment } from "react";
import { css, s } from "./runtime";
import { HubView } from "./HubView";
import { LobbyView } from "./LobbyView";
import { CupView } from "./CupView";
import { GameView } from "./GameView";
import { RoomView } from "./RoomView";
import { CpuView } from "./CpuView";
import { OnboardView } from "./OnboardView";
import { ShareView } from "./ShareView";
import { LevelUpView } from "./LevelUpView";
import { AdView } from "./AdView";
import { ToastView } from "./ToastView";
import { PickerView } from "./PickerView";
import { ChallengeView } from "./ChallengeView";
import { InterestsView } from "./InterestsView";
import { ReportView } from "./ReportView";
import { RulesView } from "./RulesView";

export function AppView({ V }: { V: any }) {
  return (<div className={V.rootCls}><div className="tbl" aria-hidden="true"><div className="glow g-coral"></div>{" "}<div className="glow g-teal"></div>{" "}<div className="glow g-amber"></div>{" "}<div className="glow g-violet"></div>{" "}<div className="vign"></div>{" "}{V.snow ? <><div className={V.partCls}>{(V.snowFlakes || []).map((sf: any, i0: number) => <Fragment key={i0}><span className="flake" style={css(`left: ${s(sf?.x)}%; --y: ${s(sf?.y)}%; animation-delay: ${s(sf?.d)}ms; animation-duration: ${s(sf?.t)}ms; width: ${s(sf?.s)}px; height: ${s(sf?.s)}px`)}></span></Fragment>)}</div></> : null}</div>{" "}{V.isHub ? <HubView V={V} /> : null}{" "}{V.isLobby ? <LobbyView V={V} /> : null}{" "}{V.isCup ? <CupView V={V} /> : null}{" "}{V.isGame ? <GameView V={V} /> : null}{" "}{V.isRoom ? <RoomView V={V} /> : null}{" "}{V.showCpu ? <CpuView V={V} /> : null}{" "}{V.showOnboard ? <OnboardView V={V} /> : null}{" "}{V.showShare ? <ShareView V={V} /> : null}{" "}{V.showLevelUp ? <LevelUpView V={V} /> : null}{" "}{V.hasAd ? <AdView V={V} /> : null}{" "}{V.hasToast ? <ToastView V={V} /> : null}{" "}{V.showPicker ? <PickerView V={V} /> : null}{" "}{V.showChallenge ? <ChallengeView V={V} /> : null}{" "}{V.hasInterests ? <InterestsView V={V} /> : null}{" "}{V.hasReport ? <ReportView V={V} /> : null}{" "}{V.showRules ? <RulesView V={V} /> : null}</div>);
}
