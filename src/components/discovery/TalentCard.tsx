import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSaved } from '../../context/SavedContext';
import { PORTFOLIO_ITEMS } from '../../constants/discoveryData';
import type { TalentProfile } from '../../constants/discoveryData';
import { AppIcon } from '../AppIcon';

interface TalentCardProps {
  talent: TalentProfile;
  layout?: 'grid' | 'row';
  recommendationReason?: string;
  invited?: boolean;
  onInvite?: () => void;
}

const STATUS_DOT: Record<string, string> = {
  available: '#17A34A',
  busy: '#F5A623',
  away: '#93A0B4',
};

const STATUS_LABEL: Record<string, string> = {
  available: 'Available',
  busy: 'Busy',
  away: 'Not Available',
};

export function TalentCard({
  talent,
  layout = 'grid',
  recommendationReason,
  invited = false,
  onInvite,
}: TalentCardProps) {
  const router = useRouter();
  const { isTalentSaved, toggleSaveTalent } = useSaved();
  const isRow = layout === 'row';

  const isSaved = isTalentSaved(talent.id);

  const handlePress = () => {
    router.push(`/talent/${talent.id}`);
  };

  const handleToggleSave = (e: any) => {
    e?.stopPropagation?.();
    toggleSaveTalent({
      id: talent.id,
      name: talent.name,
      role: talent.role + (talent.location ? ` · ${talent.location}` : ''),
      initial: talent.initial || talent.name?.[0] || 'T',
      isVerified: !!talent.isVerified,
      rating: talent.rating || 5.0,
      reviews: talent.reviews || 0,
      price: talent.price || 95,
    });
  };

  const dotColor = STATUS_DOT[talent.status] ?? '#93A0B4';
  const statusLabel = STATUS_LABEL[talent.status] ?? 'Unknown';

  const StatusBadge = () => (
    <View style={styles.statusBadge}>
      <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
      <Text style={styles.statusText}>{statusLabel}</Text>
    </View>
  );

  return (
    <Pressable
      onPress={handlePress}
      className={`bg-white border border-border rounded-[16px] p-[22px] ${isRow ? 'flex-row gap-4 items-start' : 'flex-col'}`}
    >
      <View className={`${isRow ? 'flex-1 flex-row gap-4' : ''}`}>
        {/* Avatar */}
        <View
          style={[styles.avatar, isRow ? styles.avatarRow : styles.avatarGrid]}
        >
          <Text className="text-white font-inter-bold">{talent.initial}</Text>
        </View>

        {/* Info */}
        <View className={`${isRow ? 'flex-1' : 'mt-3 mb-3'}`}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5 flex-wrap flex-1">
              <Text className="font-manrope-extraBold text-[15.5px] text-ink">{talent.name}</Text>
              {talent.isVerified && <AppIcon name="checkmark-circle" size={14} color="#EC1257" />}
              {isRow && <StatusBadge />}
            </View>
            <Pressable onPress={handleToggleSave} hitSlop={8} style={{ padding: 4 }}>
              <AppIcon name={isSaved ? 'heart' : 'heart-outline'} size={19} color={isSaved ? '#EC1257' : '#93A0B4'} />
            </Pressable>
          </View>
          <Text className="text-[12.5px] text-gray-body mt-1">{talent.role} · {talent.location}</Text>

          {!isRow && (
            <View style={styles.statusBadgeTop}>
              <StatusBadge />
            </View>
          )}

          {isRow && talent.about && (
            <Text className="text-[13px] text-gray-body mt-2 mb-2">{talent.about}</Text>
          )}

          {/* Tags — always pink-tint, never status-dependent */}
          <View className={`flex-row flex-wrap gap-1.5 ${isRow ? '' : 'mt-3 mb-3.5'}`}>
            {talent.tags.map((tag: string) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Grid portfolio strip */}
      {!isRow && (
        <View>
          <Text style={styles.portfolioLabel}>Portfolio preview</Text>
          {PORTFOLIO_ITEMS.length > 0 ? (
            <View className="flex-row gap-1.5 mb-3.5">
              {PORTFOLIO_ITEMS.slice(0, 3).map(item => (
                <View
                  key={item.id}
                  className="flex-1 aspect-[1.4] rounded-lg bg-bg-alt items-center justify-center"
                >
                  <AppIcon name={item.icon} size={20} color="#93A0B4" />
                  {item.type === 'video' && item.duration && (
                    <Text style={styles.portfolioDuration}>{item.duration}</Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.portfolioFallback}>
              <Text style={styles.portfolioFallbackText}>No portfolio preview available</Text>
            </View>
          )}
        </View>
      )}

      {recommendationReason && (
        <Text style={styles.recommendationReason}>{recommendationReason}</Text>
      )}

      {onInvite && (
        <View style={styles.recommendationActions}>
          <Pressable
            style={styles.profileAction}
            onPress={event => {
              event.stopPropagation();
              router.push(`/talent/${talent.id}`);
            }}
          >
            <Text style={styles.profileActionText}>View Profile</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: invited }}
            disabled={invited}
            style={[styles.inviteAction, invited && styles.inviteActionDone]}
            onPress={event => {
              event.stopPropagation();
              onInvite?.();
            }}
          >
            <Text style={[styles.inviteActionText, invited && styles.inviteActionTextDone]}>
              {invited ? 'Invited ✓' : 'Invite to Apply'}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Footer */}
      <View className={`${isRow ? 'items-end shrink-0 pl-2' : 'flex-row justify-between items-center border-t border-border pt-3.5'}`}>
        {isRow ? (
          <>
            <Text className="font-manrope-extraBold text-[18px] text-ink">${talent.price}/hr</Text>
            <Text className="text-[12px] text-gray-body mt-1">★ {talent.rating} ({talent.reviews})</Text>
            <View className="bg-navy px-4 py-2 rounded-lg mt-2.5">
              <Text className="text-white text-[12.5px] font-inter-bold">View Profile</Text>
            </View>
          </>
        ) : (
          <>
            <Text className="text-[12.5px] text-gray-body font-inter-medium">★ {talent.rating} ({talent.reviews})</Text>
            <Text className="font-manrope-extraBold text-[16px] text-ink">${talent.price}/hr</Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 999,
    backgroundColor: '#0B1220',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarGrid: { width: 46, height: 46 },
  avatarRow: { width: 52, height: 52 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F6F7FB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeTop: { marginTop: 8, alignSelf: 'flex-start' },
  statusDot: { width: 6, height: 6, borderRadius: 999 },
  statusText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#10172A' },
  portfolioLabel: {
    color: '#93A0B4',
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  portfolioDuration: {
    color: '#5B6472',
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    marginTop: 3,
  },
  portfolioFallback: {
    aspectRatio: 4.2,
    borderRadius: 8,
    backgroundColor: '#F6F7FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  portfolioFallbackText: {
    color: '#93A0B4',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  recommendationReason: {
    color: '#5B6472',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    lineHeight: 18,
    marginBottom: 12,
  },
  recommendationActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  profileAction: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E7E9F1',
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  profileActionText: {
    color: '#10172A',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
  inviteAction: {
    flex: 1,
    backgroundColor: '#EC1257',
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  inviteActionDone: {
    backgroundColor: '#F6F7FB',
  },
  inviteActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
  inviteActionTextDone: {
    color: '#166534',
  },
  tag: {
    backgroundColor: '#FDE8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: { color: '#C10E48', fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
