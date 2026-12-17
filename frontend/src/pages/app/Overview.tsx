
import { Link } from "react-router-dom";
import { ArrowRight, BookOpenText, CheckCircle2, Circle, FolderGit2, GitCommitHorizontal, MessageSquare, Rocket, FileCode2, Activity } from "lucide-react";
import { StatCard } from "../../components/app/StatCard";
import { EmptyState } from "../../components/app/EmptyState";
import { useAuth } from "../../contexts/AuthContext";
import { useDashboardStats } from "../../hooks/useDashboardStats";

const steps = [
  { label: "Create an account", done: true, to: "" },
  { label: "Create a project and connect a GitHub repository", done: false, to: "/app/projects" },
  { label: "Upload your documentation", done: false, to: "/app/documentation" },
  { label: "Ask the assistant your first question", done: false, to: "/app/assistant" },
];

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-2xl">
      <h2 className="border-b border-line/10 px-5 py-4 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const { data: s } = useDashboardStats();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Welcome, {user?.name.split(" ")[0]}</h2>
        <p className="mt-1 text-sm text-muted">Here's what's happening across your projects.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={FolderGit2} label="Connected repositories" value={s.repositories} hint="Repositories linked to projects" />
        <StatCard icon={FileCode2} label="Indexed files" value={s.indexedFiles} hint="Source files available to the assistant" />
        <StatCard icon={GitCommitHorizontal} label="Commits analyzed" value={s.commits} hint="Commits with change summaries" />
        <StatCard icon={BookOpenText} label="Documentation indexed" value={s.documents} hint="Uploaded documents" />
        <StatCard icon={MessageSquare} label="AI conversations" value={s.conversations} hint="Questions asked about your projects" />
        <StatCard icon={Rocket} label="Onboarding tasks" value={s.onboardingTasks} hint="Roadmaps generated" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Recent repository activity">
            <EmptyState icon={Activity} title="No repository activity yet" text="Once you connect a repository, new commits and pull requests will show up here."
              action={<Link to="/app/projects" className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glow">Go to Projects <ArrowRight size={15} /></Link>} />
          </Panel>
        </div>

        <Panel title="Get started">
          <ul className="space-y-1 p-3">
            {steps.map((st) => {
              const Icon = st.done ? CheckCircle2 : Circle;
              const row = (
                <span className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${st.done ? "text-muted line-through" : "hover:bg-brand-500/10"}`}>
                  <Icon size={18} className={st.done ? "text-emerald-400" : "text-brand-400"} />{st.label}
                </span>
              );
              return <li key={st.label}>{st.to ? <Link to={st.to}>{row}</Link> : row}</li>;
            })}
          </ul>
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Recent AI conversations">
            <EmptyState icon={MessageSquare} title="No conversations yet" text="Ask about how authentication works, where an API lives, or what changed recently." />
          </Panel>
        </div>
        <Panel title="Onboarding activity">
          <EmptyState icon={Rocket} title="No onboarding tasks yet" text="Describe a task and get a roadmap of files and commits to read first." />
        </Panel>
      </div>
    </div>
  );
}