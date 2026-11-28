import { repository } from '../db/repository.js';
import { recordAudit, type AuthenticatedRequest } from '../middleware/auth.js';
import type { ClientProject, ProjectRevision } from '../types/index.js';

/**
 * Every change to a project's content (requirements or generated website) after generation goes through here, so that:
 *  - the change becomes the project's active revision, which is what preview links and publishing use (before this, edits
 *    made after `/generate` changed only `generated_website_json` and the published site silently ignored them);
 *  - the revision snapshots both the generated website and the requirements, so rollback restores the content as well;
 *  - the audit log records the acting user (and the impersonating Super Admin, if any) and which groups changed.
 *
 * A burst of edits by the same editor (within COALESCE_MS, on an unapproved, unpublished content-edit revision) updates that
 * revision in place instead of filling the history with one revision per keystroke-save.
 */
export const COALESCE_MS = 5 * 60 * 1000;

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

export async function nextVersionNumber(projectId: string): Promise<number> {
  const revs = await repository.listRevisionsByProject(projectId);
  return revs.length ? Math.max(...revs.map((r) => r.versionNumber)) + 1 : 1;
}

export interface CommitOptions {
  /** Audit action, e.g. 'UPDATE_CONTENT'. */
  action: string;
  /** Short human note stored on the revision. */
  note: string;
  /** Content groups this change touched (for the audit trail and the revision note). */
  changedGroups?: string[];
  /** Extra audit details. */
  details?: Record<string, unknown>;
}

/** Saves the project and records the change as (or into) the active revision. Requires a generated website. */
export async function commitContent(req: AuthenticatedRequest, project: ClientProject, opts: CommitOptions): Promise<ProjectRevision | null> {
  const now = new Date();
  project.updatedAt = now.toISOString();
  let revision: ProjectRevision | null = null;

  if (project.generatedWebsite) {
    const actor = req.user!.id;
    const active = project.activeRevisionId ? await repository.getRevisionById(project.activeRevisionId) : null;
    const published = project.deploymentDetails?.publishedRevisionId;
    const note = opts.changedGroups?.length ? `${opts.note} (${opts.changedGroups.join(', ')})` : opts.note;
    const canCoalesce = !!active
      && active.projectId === project.id
      && active.kind === 'content_edit'
      && active.createdByAdminId === actor
      && !active.isApproved
      && active.id !== published
      && active.id !== project.approvedRevisionId
      && now.getTime() - Date.parse(active.createdAt) < COALESCE_MS;

    if (canCoalesce) {
      await repository.replaceRevisionContent(active!.id, {
        websiteData: clone(project.generatedWebsite),
        requirements: clone(project.requirements),
        changelogNotes: note,
        createdAt: now.toISOString(),
      });
      revision = { ...active!, websiteData: project.generatedWebsite, requirements: project.requirements, changelogNotes: note, createdAt: now.toISOString() };
    } else {
      const versionNumber = await nextVersionNumber(project.id);
      revision = await repository.createRevision({
        id: `rev_${now.getTime()}_v${versionNumber}`,
        projectId: project.id,
        versionNumber,
        variationLabel: `Content edit V${versionNumber}`,
        websiteData: clone(project.generatedWebsite),
        requirements: clone(project.requirements),
        isApproved: false,
        createdByAdminId: actor,
        changelogNotes: note,
        createdAt: now.toISOString(),
        kind: 'content_edit',
      });
    }
    project.activeRevisionId = revision.id;
  }

  await repository.saveProject(project);
  await recordAudit(req, opts.action, 'projects', project.id, {
    ...(opts.details || {}),
    ...(opts.changedGroups ? { changedGroups: opts.changedGroups } : {}),
    ...(revision ? { revisionId: revision.id } : {}),
  });
  return revision;
}

/** Restores a revision: the generated website always, and the requirements when the revision carries a snapshot (schema v6+). */
export function restoreRevision(project: ClientProject, revision: ProjectRevision): { requirementsRestored: boolean } {
  project.generatedWebsite = clone(revision.websiteData);
  if (revision.requirements) {
    project.requirements = clone(revision.requirements);
    return { requirementsRestored: true };
  }
  return { requirementsRestored: false };
}
