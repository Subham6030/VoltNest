import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Briefcase, CheckCircle2, MapPin, Search, Send } from "lucide-react";
import { submitJobApplication } from "../../lib/store";
import type { JobPosting } from "../../lib/types";
import { useDb } from "../../hooks/useDb";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";

export function CareersPage() {
  const db = useDb();
  const toast = useToast();

  const [dept, setDept] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [note, setNote] = useState("");

  const openJobs = useMemo(() => db.jobs.filter((j) => j.status === "Open"), [db.jobs]);

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(openJobs.map((j) => j.department)))],
    [openJobs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return openJobs.filter((j) => {
      if (dept !== "All" && j.department !== dept) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.department.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.summary.toLowerCase().includes(q)
      );
    });
  }, [openJobs, dept, query]);

  const openApplyModal = (job: JobPosting) => {
    setSelectedJob(job);
    setSubmittedId(null);
    setName("");
    setEmail("");
    setPhone("");
    setCity("");
    setExperience("");
    setPortfolio("");
    setNote("");
  };

  const onApply = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    const app = submitJobApplication({
      jobId: selectedJob.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      experience: experience.trim(),
      portfolio: portfolio.trim() || undefined,
      note: note.trim() || undefined,
    });
    setSubmittedId(app.id);
    toast(`Application ${app.id} submitted`);
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-accent-ink">
            <Briefcase size={13} /> Careers at VoltNest
          </div>
          <h1 className="text-[2rem] leading-tight">Build reliable LiFePO4 storage for India</h1>
          <p className="mt-2 text-muted">
            Join our engineering, sales, operations, and field service teams across Pune, Bengaluru, and Delhi NCR.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface px-4 py-3 text-sm">
          <b className="text-xl tabular-nums">{openJobs.length}</b>{" "}
          <span className="text-muted">open {openJobs.length === 1 ? "role" : "roles"}</span>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {departments.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDept(d)}
              className={
                dept === d
                  ? "cursor-pointer rounded-full border border-accent bg-accent px-3 py-1 text-xs font-semibold text-on-accent"
                  : "cursor-pointer rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-accent-ink"
              }
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role or city…"
            className="input pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-semibold text-ink">No matching open roles</p>
          <p className="mt-1 text-sm text-muted">Try clearing your filters or check back soon for new openings.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((job) => (
            <Card key={job.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="info">{job.department}</Badge>
                  <span className="text-xs text-muted">
                    {job.type} · {job.experience}
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl">{job.title}</h2>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin size={14} /> {job.location}
                </div>
                <p className="mt-3 text-sm text-muted">{job.summary}</p>
                {job.requirements.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-muted">
                    {job.requirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3">
                <span className="text-xs text-muted">Posted {job.posted}</span>
                <Button variant="primary" size="sm" onClick={() => openApplyModal(job)}>
                  Apply now
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg">Hiring team view</h2>
          <p className="mt-1 text-sm text-muted">
            Submitted applications appear immediately in the Admin Panel under Careers.
          </p>
        </div>
        <Link to="/admin/careers" className="text-sm font-semibold text-accent-ink no-underline hover:underline">
          Manage roles & applications in Admin →
        </Link>
      </Card>

      {selectedJob ? (
        <Modal title={`Apply: ${selectedJob.title}`} onClose={() => setSelectedJob(null)}>
          {submittedId ? (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-3 rounded-lg border border-good/40 bg-good/10 p-4">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-good" />
                <div>
                  <div className="font-semibold text-ink">Application received ({submittedId})</div>
                  <p className="mt-1 text-sm text-muted">
                    Thank you, {name}. Your application for <b>{selectedJob.title}</b> is now visible to the hiring team in the Admin Panel.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="primary" onClick={() => setSelectedJob(null)}>
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onApply} className="space-y-4">
              <div className="text-sm text-muted">
                {selectedJob.department} · {selectedJob.location} · {selectedJob.type}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Full name">
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Priya Sharma" />
                </Field>
                <Field label="Email">
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="priya@example.com" />
                </Field>
                <Field label="Phone">
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+91 98000 00000" />
                </Field>
                <Field label="Current city">
                  <input required value={city} onChange={(e) => setCity(e.target.value)} className="input" placeholder="Pune" />
                </Field>
                <Field label="Relevant experience">
                  <input required value={experience} onChange={(e) => setExperience(e.target.value)} className="input" placeholder="e.g. 3 years" />
                </Field>
                <Field label="LinkedIn / Portfolio (optional)">
                  <input value={portfolio} onChange={(e) => setPortfolio(e.target.value)} className="input" placeholder="https://…" />
                </Field>
              </div>

              <Field label="Cover note (optional)">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="input"
                  placeholder="Share relevant battery, solar, sales, or operations experience…"
                />
              </Field>

              <div className="flex justify-end gap-2 pt-2">
                <Button onClick={() => setSelectedJob(null)}>Cancel</Button>
                <Button type="submit" variant="primary">
                  <Send size={14} /> Submit application
                </Button>
              </div>
            </form>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
