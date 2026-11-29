export type PrioritizableTask = { id: string; priority: "low"|"normal"|"high"|"critical"; status: "todo"|"in_progress"|"blocked"|"done"|"cancelled"; dueDate?: string|null };
export declare function taskScore(task: PrioritizableTask, now?: Date): number;
export declare function rankTasks<T extends PrioritizableTask>(tasks: T[], now?: Date): T[];
