"use client";

import { copy, fill } from "./i18n";
import { REWARD_AT, useLang, useMates } from "./client-state";

export default function MatesCard() {
  const lang = useLang();
  const t = copy(lang);
  const mates = useMates();
  const unlocked = mates >= REWARD_AT;
  const progress = Math.min(100, Math.round((mates / REWARD_AT) * 100));

  return (
    <div className="mates-card">
      <div className="mates-count-row">
        <span className="mates-count">
          {mates} <span>{t["mates.count"]}</span>
        </span>
        <span className="mates-goal">{fill(t["mates.goal"], { n: REWARD_AT })}</span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={Math.min(mates, REWARD_AT)}
        aria-valuemin={0}
        aria-valuemax={REWARD_AT}
        aria-label={t["mates.progressAria"]}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="mates-status">
        {unlocked ? t["mates.unlocked"] : fill(t["mates.left"], { n: REWARD_AT - mates })}
      </p>
    </div>
  );
}
