import { Crown, Flame, Shield, Sparkles, Trophy, Zap } from "lucide-react";

export interface EloTier {
  id: string;
  name: string;
  shortName: string;
  tierRoman: string;
  minElo: number;
  nextElo: number | null;
  nextName: string | null;
  badgeClass: string;
  heroBadgeClass: string;
}

const TIERS: readonly EloTier[] = [
  {
    id: "rookie",
    name: "Court Rookie",
    shortName: "Rookie",
    tierRoman: "I",
    minElo: 0,
    nextElo: 1150,
    nextName: "Club Contender",
    badgeClass: "bg-surface-muted text-muted-foreground border border-border",
    heroBadgeClass: "bg-white/15 text-hero-fg border border-white/20",
  },
  {
    id: "contender",
    name: "Club Contender",
    shortName: "Contender",
    tierRoman: "II",
    minElo: 1150,
    nextElo: 1250,
    nextName: "Club Striker",
    badgeClass: "bg-court-soft text-court-strong border border-court/30",
    heroBadgeClass: "bg-volt text-volt-fg font-extrabold",
  },
  {
    id: "striker",
    name: "Club Striker",
    shortName: "Striker",
    tierRoman: "III",
    minElo: 1250,
    nextElo: 1400,
    nextName: "District Smasher",
    badgeClass: "bg-volt text-volt-fg font-extrabold",
    heroBadgeClass: "bg-volt text-volt-fg font-extrabold",
  },
  {
    id: "smasher",
    name: "District Smasher",
    shortName: "Smasher",
    tierRoman: "IV",
    minElo: 1400,
    nextElo: 1550,
    nextName: "Colombo Elite",
    badgeClass: "bg-smash-soft text-smash border border-smash/30",
    heroBadgeClass: "bg-smash text-smash-fg font-extrabold",
  },
  {
    id: "elite",
    name: "Colombo Elite",
    shortName: "Elite",
    tierRoman: "V",
    minElo: 1550,
    nextElo: 1700,
    nextName: "Shuttle Master",
    badgeClass: "bg-trophy-soft text-trophy border border-trophy/35",
    heroBadgeClass: "bg-trophy text-[#141004] font-extrabold",
  },
  {
    id: "master",
    name: "Shuttle Master",
    shortName: "Master",
    tierRoman: "VI",
    minElo: 1700,
    nextElo: null,
    nextName: null,
    badgeClass: "bg-trophy text-[#141004] font-extrabold shadow-xs",
    heroBadgeClass: "bg-trophy text-[#141004] font-extrabold shadow-xs",
  },
];

export function getEloTier(rating: number): EloTier {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (rating >= TIERS[i].minElo) {
      return TIERS[i];
    }
  }
  return TIERS[0];
}

export function getTierProgress(rating: number) {
  const tier = getEloTier(rating);
  if (!tier.nextElo) {
    return { tier, pct: 100, remaining: 0 };
  }
  const span = Math.max(1, tier.nextElo - tier.minElo);
  const gained = Math.max(0, rating - tier.minElo);
  const pct = Math.min(100, Math.max(6, Math.round((gained / span) * 100)));
  return {
    tier,
    pct,
    remaining: Math.max(0, tier.nextElo - rating),
  };
}

function TierIcon({ id }: { id: string }) {
  switch (id) {
    case "master":
      return <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "elite":
      return <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "smasher":
      return <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "striker":
      return <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "contender":
      return <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />;
    default:
      return <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
}

export function RankTierBadge({
  rating,
  compact = false,
  onHero = false,
}: {
  rating: number;
  compact?: boolean;
  onHero?: boolean;
}) {
  const tier = getEloTier(rating);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight ${
        onHero ? tier.heroBadgeClass : tier.badgeClass
      }`}
    >
      <TierIcon id={tier.id} />
      <span>
        {compact ? tier.shortName : `${tier.name} · Tier ${tier.tierRoman}`}
      </span>
    </span>
  );
}

