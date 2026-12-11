import type { JobItem } from '../constants/buyingData';
import type { TalentProfile } from '../constants/discoveryData';

export interface TalentMatch {
  talent: TalentProfile;
  score: number;
  matchedSkills: string[];
  reason: string;
}

function normalizeSkills(skills: string | string[]): string[] {
  const values = Array.isArray(skills) ? skills : skills.split(',');
  return values.map(skill => skill.trim().toLowerCase()).filter(Boolean);
}

export function matchTalent(
  job: JobItem,
  talentDataset: TalentProfile[],
  currentUserId?: string,
): TalentMatch[] {
  const excludedIds = new Set([
    ...(job.proposals || []).map(proposal => proposal.freelancerId),
    ...(currentUserId ? [currentUserId] : []),
  ]);
  const requiredSkills = normalizeSkills(job.requiredSkills);

  // Verification is an eligibility requirement, not a ranking signal.
  return talentDataset
    .filter(talent =>
      talent.isVerified &&
      talent.status !== 'away' &&
      talent.id !== currentUserId &&
      !excludedIds.has(talent.id) &&
      talent.category === job.category
    )
    .map(talent => {
      const talentSkills = normalizeSkills(talent.skills);
      const matchedSkills = requiredSkills.filter(skill => talentSkills.includes(skill));
      const available = talent.status === 'available';
      const withinBudget = talent.price <= job.budget;
      const score =
        matchedSkills.length * 10 +
        (withinBudget ? 3 : 0) +
        (available ? 4 : 1);
      const reasonParts = matchedSkills.length > 0
        ? [`Matches: ${matchedSkills.slice(0, 2).join(', ')}`]
        : [`Matches: ${talent.category}`];
      reasonParts.push(available ? 'Available now' : 'Busy');

      return {
        talent,
        score,
        matchedSkills,
        reason: reasonParts.join(' · '),
      };
    })
    .sort((a, b) => b.score - a.score || a.talent.name.localeCompare(b.talent.name));
}
