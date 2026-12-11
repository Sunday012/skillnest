import { FEATURED_TALENT } from '../constants/discoveryData';
import type { JobItem } from '../constants/buyingData';
import { matchTalent, type TalentMatch } from '../utils/matchTalent';

export function getRecommendedTalent(job: JobItem, currentUserName?: string): TalentMatch[] {
  const currentUserId = FEATURED_TALENT.find(
    talent => talent.name.toLowerCase() === currentUserName?.toLowerCase()
  )?.id;
  return matchTalent(job, FEATURED_TALENT, currentUserId);
}
