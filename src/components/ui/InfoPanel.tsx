"use client";

import { MdClose } from "react-icons/md";
import { getBody } from "@/data/bodies";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";
import { liveStats } from "@/lib/liveStats";
import { AU_KM } from "@/sim/kepler";
import { formatDistance, formatLightTime, formatSimDate, formatSimTime, formatSpeed } from "@/sim/format";
import { RecordingPlayer } from "./RecordingPlayer";

function LiveRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <dt className="text-[13px] text-dust">{label}</dt>
      <dd className="text-right">
        <span className="font-display text-[19px] font-medium tabular-nums">{value}</span>
        {sub && <span className="block text-xs text-dust tabular-nums">{sub}</span>}
      </dd>
    </div>
  );
}

/** Facts for the selected body: a side card on desktop, a bottom sheet on phones. */
export function InfoPanel() {
  const selected = useSimStore((s) => s.selected);
  const epoch = useSimStore((s) => s.displayEpochMs);
  if (!selected) return null;
  const body = getBody(selected);
  const live = liveStats(selected, epoch);

  return (
    <section
      aria-label={`${body.name} facts`}
      className="quiet-scroll absolute inset-x-3 bottom-[210px] max-h-[38dvh] overflow-y-auto rounded-2xl border border-white/10 bg-glass p-5 backdrop-blur-md sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-6 sm:max-h-[calc(100dvh-240px)] sm:w-[360px] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-sunlight">{body.kind}</p>
          <h2 className="mt-0.5 font-display text-[44px] font-semibold leading-none sm:text-[52px]">{body.name}</h2>
        </div>
        <button
          type="button"
          onClick={() => selectBody(null)}
          aria-label="Close and show the whole system"
          className="-mr-2 -mt-1 flex size-11 shrink-0 items-center justify-center rounded-[10px] text-dust transition-colors hover:bg-white/10 hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunlight"
        >
          <MdClose aria-hidden="true" className="size-5" />
        </button>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-mist">{body.description}</p>

      <div className="mt-5 rounded-xl bg-white/[0.04] px-4 py-3">
        <h3 className="text-sm font-semibold">
          On {formatSimDate(epoch)}, {formatSimTime(epoch)}
        </h3>
        <dl className="mt-1 divide-y divide-white/[0.06]">
          {live.sunAU !== undefined && (
            <LiveRow
              label="From the Sun"
              value={formatDistance(live.sunAU, live.sunAU * AU_KM).km}
              sub={formatDistance(live.sunAU, live.sunAU * AU_KM).au}
            />
          )}
          {live.earthAU !== undefined && (
            <LiveRow
              label="From Earth"
              value={formatDistance(live.earthAU, live.earthAU * AU_KM).km}
              sub={formatDistance(live.earthAU, live.earthAU * AU_KM).au}
            />
          )}
          {live.speedKmS !== undefined && <LiveRow label="Orbital speed" value={formatSpeed(live.speedKmS)} />}
          {live.lightFromEarthS !== undefined && (
            <LiveRow label="Light from Earth takes" value={formatLightTime(live.lightFromEarthS)} />
          )}
          {live.lightFromEarthS === undefined && live.lightFromSunS !== undefined && (
            <LiveRow label="Sunlight takes" value={formatLightTime(live.lightFromSunS)} />
          )}
        </dl>
      </div>

      <RecordingPlayer id={selected} />

      <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4">
        {body.facts.map((f) => (
          <div key={f.label} className="border-t border-white/10 pt-2.5">
            <dt className="text-[13px] text-dust">{f.label}</dt>
            <dd className="mt-0.5 font-display text-[19px] font-medium tabular-nums leading-tight">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs leading-relaxed text-dust">
        Facts: NASA Planetary Fact Sheet. Positions: JPL approximate orbital elements (most accurate 1800–2050)
        {selected === "earth" ? "; Earth's position is the Earth–Moon centre of mass" : ""}.
      </p>
    </section>
  );
}
