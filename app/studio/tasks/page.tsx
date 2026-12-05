import { ModuleHeader } from "@/components/studio/module-header";
import { GrowthWorkManagement } from "@/components/studio/growth-work-management";
import { databaseEnabled } from "@/lib/db";
import { listWorkProjects, listWorkTasks, listWorkTaskTags } from "@/lib/growth-tasks";
import "./work-management.css";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  let projects = [];
  let tasks = [];
  let tags = [];
  let databaseReady = databaseEnabled();
  try {
    [projects, tasks, tags] = await Promise.all([listWorkProjects(), listWorkTasks(), listWorkTaskTags()]);
  } catch {
    databaseReady = false;
  }
  return <><ModuleHeader eyebrow="DRIFT · PROSJEKTARBEID" title="Oppgaver og prosjekter" description="Samle arbeid, ansvar, frister og fremdrift i Growth." /><GrowthWorkManagement initialProjects={projects} initialTasks={tasks} initialTags={tags} databaseReady={databaseReady} /></>;
}
