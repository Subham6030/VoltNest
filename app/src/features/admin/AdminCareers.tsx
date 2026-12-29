import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Plus } from "lucide-react";
import { addJobPosting, setApplicationStage, setJobStatus } from "../../lib/store";
import type { ApplicationStage, JobApplication, JobStatus, JobType } from "../../lib/types";
import { cn } from "../../lib/cn";
import { useDb } from "../../hooks/useDb";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { Kpis } from "../../components/ui/Kpis";
import { Modal } from "../../components/ui/Modal";
import { PageHeader } from "../../components/ui/PageHeader";
import { useToast } from "../../components/ui/Toast";

const APP_STAGES: ApplicationStage[] = ["Applied", "Reviewing", "Interview", "Offer", "Hired", "Rejected"];
const JOB_STATUSES: JobStatus[] = ["Open", "Paused", "Closed"];

function jobTone(status: JobStatus) {
  if (status === "Open") return "good";
  if (status === "Paused") return "warn";
  return "muted";
}

function stageTone(stage: ApplicationStage) {
  if (stage === "Hired" || stage === "Offer") return "good";
  if (stage === "Interview" || stage === "Reviewing") return "info";
  if (stage === "Rejected") return "bad";
  return "muted";
}

export function AdminCareers() {
  const db = useDb();
  const toast = useToast();

  const [tab, setTab] = useState<"applications" | "jobs">("applications");
  const [stageFilter, setStageFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showNewJob, setShowNewJob] = useState(false);
  const [viewApp, setViewApp] = useState<JobApplication | null>(null);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [location, setLocation] = useState("Pune, Maharashtra");
  const [type, setType] = useState<JobType>("Full-time");
  const [experience, setExperience] = useState("2-4 years");
  const [summary, setSummary] = useState("");
  const [requirementsText, setRequirementsText] = useState("");

  const openCount = db.jobs.filter((j) => j.status === "Open").length;
  const interviewCount = db.applications.filter((a) => a.stage === "Interview" || a.stage === "Offer").length;
  const hiredCount = db.applications.filter((a) => a.stage === "Hired").length;

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.applications.filter((a) => {
      if (stageFilter !== "All" && a.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.jobTitle.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q)
      );
    });
  }, [db.applications, stageFilter, search]);

  const onCreateJob = (e: FormEvent) => {
    e.preventDefault();
    const requirements = requirementsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const job = addJobPosting({
      title: title.trim(),
      department: department.trim(),
      location: location.trim(),
      type,
      experience: experience.trim(),
      summary: summary.trim(),
      requirements,
    });
    toast(`Posted ${job.id}: ${job.title}`);
    setShowNewJob(false);
    setTitle("");
    setSummary("");
    setRequirementsText("");
    setTab("jobs");
  };

  return (
    <div>
      <PageHeader
        title="Careers & hiring"
        subtitle="Manage open roles and review candidate applications from the storefront."
        actions={
          <>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[13px] font-medium text-ink no-underline hover:border-accent-ink"
            >
              View public page <ExternalLink size={13} />
            </Link>
            <Button variant="primary" size="sm" onClick={() => setShowNewJob(true)}>
              <Plus size={14} /> Post new role
            </Button>
          </>
        }
      />

      <Kpis
        items={[
          [openCount, "Open roles"],
          [db.applications.length, "Total applicants"],
          [interviewCount, "Interview / Offer"],
          [hiredCount, "Hired"],
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("applications")}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium",
              tab === "applications" ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:border-accent-ink",
            )}
          >
            Applications ({db.applications.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("jobs")}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium",
              tab === "jobs" ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:border-accent-ink",
            )}
          >
            Job openings ({db.jobs.length})
          </button>
        </div>

        {tab === "applications" ? (
          <div className="flex flex-wrap gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="input w-auto py-1.5 text-sm"
              aria-label="Filter by stage"
            >
              <option value="All">All stages</option>
              {APP_STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate or role…"
              className="input w-56 py-1.5 text-sm"
            />
          </div>
        ) : null}
      </div>

      {tab === "applications" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Candidate</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">City</th>
                <th className="px-4 py-3 font-medium">Experience</th>
                <th className="px-4 py-3 font-medium">Applied</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted">
                    No applications match your filter.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="border-b border-line last:border-b-0 hover:bg-raise/50">
                    <td className="px-4 py-3 font-mono text-xs text-muted">{app.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{app.name}</div>
                      <div className="text-xs text-muted">{app.email}</div>
                    </td>
                    <td className="px-4 py-3">{app.jobTitle}</td>
                    <td className="px-4 py-3 text-muted">{app.city}</td>
                    <td className="px-4 py-3 text-muted">{app.experience}</td>
                    <td className="px-4 py-3 text-xs text-muted tabular-nums">{app.date}</td>
                    <td className="px-4 py-3">
                      <select
                        value={app.stage}
                        onChange={(e) => {
                          const next = e.target.value as ApplicationStage;
                          setApplicationStage(app.id, next);
                          toast(`${app.name} moved to ${next}`);
                        }}
                        className="input w-auto py-1 text-xs"
                        aria-label={`Stage for ${app.name}`}
                      >
                        {APP_STAGES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" onClick={() => setViewApp(app)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {db.jobs.map((job) => {
            const count = db.applications.filter((a) => a.jobId === job.id).length;
            return (
              <Card key={job.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted">{job.id}</span>
                      <Badge tone={jobTone(job.status)}>{job.status}</Badge>
                    </div>
                    <span className="text-xs text-muted">
                      {count} {count === 1 ? "applicant" : "applicants"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg">{job.title}</h3>
                  <div className="text-xs text-muted">
                    {job.department} · {job.location} · {job.type} · {job.experience}
                  </div>
                  <p className="mt-2 text-sm text-muted">{job.summary}</p>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-3">
                  <span className="text-xs text-muted">Posted {job.posted}</span>
                  <select
                    value={job.status}
                    onChange={(e) => {
                      const next = e.target.value as JobStatus;
                      setJobStatus(job.id, next);
                      toast(`${job.title} marked ${next}`);
                    }}
                    className="input w-auto py-1 text-xs"
                    aria-label={`Status for ${job.title}`}
                  >
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showNewJob ? (
        <Modal title="Post new job opening" onClose={() => setShowNewJob(false)}>
          <form onSubmit={onCreateJob} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Job title">
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="e.g. Quality Assurance Lead" />
              </Field>
              <Field label="Department">
                <input required value={department} onChange={(e) => setDepartment(e.target.value)} className="input" placeholder="Engineering" />
              </Field>
              <Field label="Location">
                <input required value={location} onChange={(e) => setLocation(e.target.value)} className="input" placeholder="Pune, Maharashtra" />
              </Field>
              <Field label="Employment type">
                <select value={type} onChange={(e) => setType(e.target.value as JobType)} className="input">
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </Field>
              <Field label="Experience" className="sm:col-span-2">
                <input required value={experience} onChange={(e) => setExperience(e.target.value)} className="input" placeholder="2-4 years" />
              </Field>
            </div>

            <Field label="Role summary">
              <textarea required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className="input" placeholder="Describe responsibilities and impact…" />
            </Field>

            <Field label="Key requirements (one per line)">
              <textarea rows={3} value={requirementsText} onChange={(e) => setRequirementsText(e.target.value)} className="input" placeholder="Requirement 1&#10;Requirement 2" />
            </Field>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setShowNewJob(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Publish role</Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {viewApp ? (
        <Modal title={`${viewApp.name} · ${viewApp.id}`} onClose={() => setViewApp(null)}>
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-ink">{viewApp.jobTitle}</span>
              <Badge tone={stageTone(viewApp.stage)}>{viewApp.stage}</Badge>
            </div>
            <div className="grid gap-2 rounded-lg border border-line bg-bg p-3 sm:grid-cols-2">
              <div><span className="text-muted">Email:</span> {viewApp.email}</div>
              <div><span className="text-muted">Phone:</span> {viewApp.phone}</div>
              <div><span className="text-muted">City:</span> {viewApp.city}</div>
              <div><span className="text-muted">Experience:</span> {viewApp.experience}</div>
              <div><span className="text-muted">Applied:</span> {viewApp.date}</div>
              {viewApp.portfolio ? (
                <div className="truncate">
                  <span className="text-muted">Link:</span>{" "}
                  <a href={viewApp.portfolio} target="_blank" rel="noreferrer" className="text-accent-ink">
                    {viewApp.portfolio}
                  </a>
                </div>
              ) : null}
            </div>
            {viewApp.note ? (
              <div>
                <div className="mb-1 text-xs font-semibold text-muted uppercase">Candidate note</div>
                <p className="rounded-lg border border-line bg-bg p-3 text-ink">{viewApp.note}</p>
              </div>
            ) : null}
            <div className="flex justify-end">
              <Button variant="primary" onClick={() => setViewApp(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
