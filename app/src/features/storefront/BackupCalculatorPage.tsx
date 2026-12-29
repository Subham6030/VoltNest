import { BackupSizer } from "./BackupSizer";
import { Link } from "react-router-dom";
import { buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

export function BackupCalculatorPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-6 max-w-2xl">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Backup sizer</h1>
        <p className="mt-2 text-muted">
          Pick the appliances you need to keep running through an outage, set how many hours of backup you want, and
          we'll recommend the right VoltNest pack.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <BackupSizer />
        <div className="space-y-5">
          <Card>
            <h2 className="mb-2 text-lg">How we calculate it</h2>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <b className="text-ink">Load:</b> watts × quantity for each appliance.
              </li>
              <li>
                <b className="text-ink">Energy needed:</b> load × hours ÷ 0.81, allowing for 90% inverter efficiency and
                90% usable depth of discharge.
              </li>
              <li>
                <b className="text-ink">Pack choice:</b> the smallest Home backup or Solar storage pack that covers the
                need, or several units of the largest pack.
              </li>
            </ul>
          </Card>
          <Card>
            <h2 className="mb-2 text-lg">Want an installer to check?</h2>
            <p className="text-sm text-muted">
              Estimates are a starting point only. An electrician should confirm wiring, inverter rating and surge loads.
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Link to="/dealers" className={buttonClass("default", "sm")}>Find a dealer</Link>
              <Link to="/contact" className={buttonClass("default", "sm")}>Get a quote</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
