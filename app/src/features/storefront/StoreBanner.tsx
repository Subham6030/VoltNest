import { Link } from "react-router-dom";
import { ArrowRight, BatteryCharging, Zap } from "lucide-react";
import { buttonClass } from "../../components/ui/Button";

const stats = [
  ["2k–6k", "full charge cycles"],
  ["Up to 8 yrs", "warranty cover"],
  ["3 hubs", "Pune · Delhi · Bengaluru"],
];

export function StoreBanner() {
  return (
    <section className="relative isolate overflow-hidden bg-[#06100b] text-white">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/images/banner-solar-home.jpg"
          alt="Rooftop solar panels on a brick home"
          className="h-full w-full origin-left scale-[1.3] object-cover object-center"
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,16,11,0.95)_0%,rgba(6,16,11,0.85)_34%,rgba(6,16,11,0.42)_70%,rgba(6,16,11,0.3)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#06100b] via-transparent to-[#06100b]/25" />

      <div className="relative mx-auto grid max-w-[1160px] items-center gap-10 px-5 py-14 sm:py-16 lg:min-h-[520px] lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14 lg:py-20">
        <div className="max-w-[640px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/85 backdrop-blur-sm">
            <Zap size={13} className="text-accent" /> LiFePO4 battery packs · Made in Pune
          </span>
          <h1 className="mt-5 text-[clamp(2.4rem,5.4vw,4.3rem)] font-stretch-[125%] leading-[1.04] font-extrabold text-white">
            Power that stays on <span className="text-accent">when the grid goes out.</span>
          </h1>
          <p className="mt-5 max-w-[50ch] text-[1.05rem] text-white/75">
            Lithium iron phosphate packs for homes, rooftop solar, e-rickshaws, scooters and telecom sites — engineered
            to cycle harder and last longer.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/shop" className={buttonClass("primary")}>
              Explore battery range <ArrowRight size={16} />
            </Link>
            <Link
              to="/backup-calculator"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3.5 py-2 font-medium whitespace-nowrap text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <BatteryCharging size={16} /> Size my backup
            </Link>
          </div>
          <dl className="mt-9 grid max-w-[520px] grid-cols-3 gap-4 border-t border-white/15 pt-5">
            {stats.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-[10px] leading-tight tracking-[0.1em] text-white/55 uppercase sm:text-[11px] sm:tracking-[0.12em]">
                  {label}
                </dt>
                <dd className="text-base font-extrabold text-white sm:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hidden lg:block">
          <div className="ml-auto w-full max-w-[340px] rounded-2xl border border-white/15 bg-black/35 p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <div className="overflow-hidden rounded-xl">
              <img
                src="/images/banner-lfp-cells.jpg"
                alt="Prismatic LiFePO4 cells wired into a pack"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-1.5 pt-3 pb-1">
              <div>
                <div className="text-sm font-semibold text-white">Graded LFP cells</div>
                <div className="text-xs text-white/60">Matched before every pack build</div>
              </div>
              <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-on-accent">
                4000+ cycles
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
