import {
  BookOpenText, FolderGit2, GitCommitHorizontal, LayoutGrid, MessageSquare, Rocket, Settings, Users, FileCode2,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
  blurb: string;
  milestone: string;
}

export const navItems: NavItem[] = [
  { label: "Overview", path: "/app", icon: LayoutGrid, end: true, blurb: "", milestone: "" },
  { label: "Projects", path: "/app/projects", icon: FolderGit2, blurb: "Create projects and connect a GitHub repository to each one.", milestone: "Milestone 2" },
  { label: "Repository Explorer", path: "/app/repository", icon: FileCode2, blurb: "Browse branches, contributors, files and pull requests of a connected repository.", milestone: "Milestone 4" },
  { label: "AI Assistant", path: "/app/assistant", icon: MessageSquare, blurb: "Ask questions about your project and get answers with file and commit references.", milestone: "Milestone 3" },
  { label: "Documentation", path: "/app/documentation", icon: BookOpenText, blurb: "Upload PDF, Markdown and text documents so the assistant can answer from them.", milestone: "Milestone 3" },
  { label: "Commit Intelligence", path: "/app/commits", icon: GitCommitHorizontal, blurb: "See what changed in each commit, which modules it affects, and what to know next.", milestone: "Milestone 5" },
  { label: "Developer Onboarding", path: "/app/onboarding", icon: Rocket, blurb: "Describe a task and get a step-by-step roadmap with the files and commits to read.", milestone: "Milestone 6" },
  { label: "Team", path: "/app/team", icon: Users, blurb: "Invite members and manage Admin and Developer roles.", milestone: "Next up" },
  { label: "Settings", path: "/app/settings", icon: Settings, blurb: "", milestone: "" },
];