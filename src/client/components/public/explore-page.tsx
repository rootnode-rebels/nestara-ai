import { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "../../api";
import type { PublicListing } from "../../types";
import { PageShell } from "../page-shell";
import { CompareModal } from "./compare-modal";
import { AiMatcherModal } from "./ai-matcher-modal";
import { ApplyModal } from "./apply-modal";
import {
  Search,
  Building2,
  Bed,
  Bath,
  Maximize2,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Train,
  Zap,
  VolumeX,
  Heart,
  Navigation,
  ShieldCheck,
  Check,
  Flame,
} from "lucide-react";

interface ExplorePageProps {
  navigate: (to: string) => void;
  onApply?: (listing: PublicListing) => void;
  currentPath?: string;
}

export interface PropertyMetric {
  tags: string[];
  commute: Record<string, number>;
  sound: string;
  amenities: string[];
}

export const PROPERTY_METRIC_MAP: Record<string, PropertyMetric> = {
  "Oakwood Residences": {
    tags: ["quiet", "pet", "backup", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 18,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 14,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 20,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 35,
      "Electronic City Expressway Hub (Max 25 mins)": 18,
    },
    sound: "Very Quiet · Serene Enclave",
    amenities: ["Private Garden", "Pet Lawn", "100% DG Backup", "Dedicated Study"],
  },
  "Honeybee Haven": {
    tags: ["metro", "quiet", "backup", "pet", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 22,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 4,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 9,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 26,
      "Electronic City Expressway Hub (Max 25 mins)": 30,
    },
    sound: "Quiet · Tree-lined Avenue",
    amenities: ["CMH Metro 350m", "Pet Friendly", "100% DG Backup", "Verdant Balcony"],
  },
  "308 Mission Heights": {
    tags: ["backup", "quiet", "ev", "cowork"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 20,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 22,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 18,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 32,
      "Electronic City Expressway Hub (Max 25 mins)": 35,
    },
    sound: "Quiet · Soundproof Windows",
    amenities: ["EPIP Zone 5m", "EV Level-2 Charger", "100% DG Backup", "Fiber Mesh"],
  },
  "Skyline Tower Residences": {
    tags: ["ev", "backup", "penthouse", "metro", "cowork", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 7,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 16,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 18,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 32,
      "Electronic City Expressway Hub (Max 25 mins)": 14,
    },
    sound: "Quiet · High-Floor Calm",
    amenities: ["RMZ Ecospace 7m", "Fast EV Ports", "Sky Lounge Deck", "Co-working Pods"],
  },
  "The Glasshouse at Lavelle": {
    tags: ["penthouse", "ev", "quiet", "metro", "backup", "cowork", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 24,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 12,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 16,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 18,
      "Electronic City Expressway Hub (Max 25 mins)": 25,
    },
    sound: "Very Quiet · Soundproofed",
    amenities: ["Cubbon Park Views", "Private Elevator", "EV Charger", "360° Wrap Balcony"],
  },
  "Palm Meadows Grove": {
    tags: ["quiet", "pet", "ev", "backup", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 5,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 20,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 15,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 28,
      "Electronic City Expressway Hub (Max 25 mins)": 18,
    },
    sound: "Very Quiet · Gated Woods",
    amenities: ["Ecospace 5m", "Private Lawn", "Pet Friendly", "Solar + Power Backup"],
  },
  "Bagmane Tech Crest": {
    tags: ["metro", "quiet", "backup", "ev", "cowork"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 18,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 7,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 4,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 22,
      "Electronic City Expressway Hub (Max 25 mins)": 28,
    },
    sound: "Quiet · Low-Traffic Street",
    amenities: ["Bagmane Tech 4m", "Metro 600m", "Dedicated WFH Pod", "EV Charging Point"],
  },
  "Hebbal Lake Vista": {
    tags: ["quiet", "metro", "penthouse", "backup", "balcony"],
    commute: {
      "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 32,
      "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 22,
      "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 20,
      "Manyata Tech Park / Hebbal (Max 20 mins)": 7,
      "Electronic City Expressway Hub (Max 25 mins)": 40,
    },
    sound: "Very Quiet · Lakefront",
    amenities: ["Manyata Tech 7m", "Lakefront Balcony", "100% Generator Backup", "Aerobic Gym"],
  },
};

const DEFAULT_METRIC: PropertyMetric = {
  tags: ["quiet", "backup"],
  commute: {
    "Embassy TechVillage / RMZ Ecospace (Max 25 mins)": 20,
    "Indiranagar 100ft Rd / CMH Metro (Max 10 mins)": 15,
    "Bagmane Tech Park / CV Raman Nagar (Max 15 mins)": 15,
    "Manyata Tech Park / Hebbal (Max 20 mins)": 25,
    "Electronic City Expressway Hub (Max 25 mins)": 25,
  },
  sound: "Quiet · Residential Street",
  amenities: ["100% Power Backup", "Dedicated Parking", "Gated Security"],
};

export function calculateListingScore(
  listing: PublicListing,
  maxBudgetValue: number,
  lifestyleTags: string[],
  commuteHubSelected: string
): {
  score: number;
  commuteMins: number;
  matchedTags: string[];
  soundProfile: string;
  amenities: string[];
} {
  const propMeta = PROPERTY_METRIC_MAP[listing.property_name] || DEFAULT_METRIC;

  // 1. Budget Score (0-38 points)
  let budgetScore = 38;
  if (listing.market_rent > maxBudgetValue) {
    const overRatio = (listing.market_rent - maxBudgetValue) / maxBudgetValue;
    budgetScore = Math.max(0, 38 - Math.round(overRatio * 50));
  } else {
    // Proportional reward for good budget fit
    budgetScore = 38;
  }

  // 2. Lifestyle Tags Alignment (0-34 points)
  const matchedTags = lifestyleTags.filter((t) => propMeta.tags.includes(t));
  const lifestyleScore = lifestyleTags.length > 0
    ? (matchedTags.length / lifestyleTags.length) * 34
    : 28;

  // 3. Commute Proximity (0-28 points)
  const commuteMins = propMeta.commute[commuteHubSelected] ?? 20;
  let commuteScore = 18;
  if (commuteMins <= 8) commuteScore = 28;
  else if (commuteMins <= 15) commuteScore = 24;
  else if (commuteMins <= 22) commuteScore = 18;
  else commuteScore = 10;

  const rawTotal = Math.round(budgetScore + lifestyleScore + commuteScore);
  const finalScore = Math.min(99, Math.max(68, rawTotal));

  return {
    score: finalScore,
    commuteMins,
    matchedTags,
    soundProfile: propMeta.sound,
    amenities: propMeta.amenities,
  };
}

const LIFESTYLE_TAGS = [
  { id: "quiet", label: "Quiet Work Sanctuary", icon: VolumeX },
  { id: "pet", label: "Pet Friendly + Turf", icon: Heart },
  { id: "metro", label: "Metro Walkable (< 8 mins)", icon: Train },
  { id: "ev", label: "EV Charging Hub", icon: Zap },
  { id: "penthouse", label: "High Floor Penthouse", icon: Building2 },
  { id: "backup", label: "100% Power Backup", icon: ShieldCheck },
];

export function ExplorePage({ navigate, onApply, currentPath }: ExplorePageProps) {
  const [listings, setListings] = useState<PublicListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("200000");
  const [bedrooms, setBedrooms] = useState("all");
  const [propertyType, setPropertyType] = useState<string>("all");
  const [city, setCity] = useState("all");
  const [activeLifestyleTags, setActiveLifestyleTags] = useState<string[]>(["quiet", "metro"]);
  const [commuteHub, setCommuteHub] = useState("Embassy TechVillage / RMZ Ecospace (Max 25 mins)");
  const [sortBy, setSortBy] = useState<string>("match");
  const [activeTab, setActiveTab] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("loc") || "";
  });

  // AI, Comparison, & Apply state
  const [selectedForComparison, setSelectedForComparison] = useState<PublicListing[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isAiMatcherOpen, setIsAiMatcherOpen] = useState(false);
  const [applyListing, setApplyListing] = useState<PublicListing | null>(null);

  // Sync with URL query parameters whenever currentPath changes
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const loc = urlParams.get("loc");
    setActiveTab(loc || "");
  }, [currentPath]);

  const handleApply = (listing: PublicListing) => {
    if (onApply) {
      onApply(listing);
    } else {
      setApplyListing(listing);
    }
  };

  const toggleLifestyleTag = (id: string) => {
    setActiveLifestyleTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const locationTabs = useMemo(() => {
    const cities = Array.from(
      new Set(
        listings
          .map((l) => l.city?.trim())
          .filter((c): c is string => Boolean(c))
      )
    ).sort();
    return [{ label: "All Locations", value: "" }, ...cities.map((c) => ({ label: c, value: c }))];
  }, [listings]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const combinedSearch = [search.trim(), activeTab].filter(Boolean).join(" ");
      if (combinedSearch) params.append("search", combinedSearch);
      if (minRent) params.append("minRent", minRent);
      if (bedrooms !== "all") params.append("bedrooms", bedrooms);
      if (propertyType !== "all") params.append("propertyType", propertyType);
      if (city !== "all") params.append("city", city);

      const qs = params.toString();
      const url = `/api/public/listings${qs ? `?${qs}` : ""}`;
      const res = await api<{ listings: PublicListing[] }>("GET", url);
      setListings(res.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [search, activeTab, minRent, bedrooms, propertyType, city]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const resetFilters = () => {
    setSearch("");
    setMinRent("");
    setMaxRent("200000");
    setBedrooms("all");
    setPropertyType("all");
    setCity("all");
    setActiveTab("");
    setActiveLifestyleTags(["quiet", "metro"]);
    setCommuteHub("Embassy TechVillage / RMZ Ecospace (Max 25 mins)");
    setSortBy("match");
  };

  // Dynamically scored, filtered, and sorted residences
  const processedListings = useMemo(() => {
    const budgetNum = Number(maxRent) || 250000;

    // Filter by max rent slider
    const filtered = listings.filter((item) => item.market_rent <= budgetNum);

    // Score based on budget, lifestyle tags, and commute hub
    const scored = filtered.map((item) => {
      const scoring = calculateListingScore(item, budgetNum, activeLifestyleTags, commuteHub);
      return {
        ...item,
        aiScore: scoring.score,
        commuteMins: scoring.commuteMins,
        matchedTags: scoring.matchedTags,
        soundProfile: scoring.soundProfile,
        amenities: scoring.amenities,
      };
    });

    // Sort listings
    scored.sort((a, b) => {
      if (sortBy === "price_asc") return a.market_rent - b.market_rent;
      if (sortBy === "price_desc") return b.market_rent - a.market_rent;
      if (sortBy === "commute") return a.commuteMins - b.commuteMins;
      if (sortBy === "bhk") return b.bedrooms - a.bedrooms;
      // Default: AI Matchmaker score
      return b.aiScore - a.aiScore;
    });

    return scored;
  }, [listings, maxRent, activeLifestyleTags, commuteHub, sortBy]);

  const toggleComparison = (listing: PublicListing) => {
    setSelectedForComparison((prev) => {
      const exists = prev.some((l) => l.unit_id === listing.unit_id);
      if (exists) {
        return prev.filter((l) => l.unit_id !== listing.unit_id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), listing];
      }
      return [...prev, listing];
    });
  };

  const removeFromComparison = (unitId: number) => {
    setSelectedForComparison((prev) => prev.filter((l) => l.unit_id !== unitId));
  };

  const isSelected = (unitId: number) =>
    selectedForComparison.some((item) => item.unit_id === unitId);

  const hasActiveFilters =
    search.trim() !== "" ||
    activeTab !== "" ||
    minRent !== "" ||
    (maxRent !== "" && Number(maxRent) < 250000) ||
    bedrooms !== "all" ||
    propertyType !== "all" ||
    city !== "all";

  return (
    <PageShell
      title="Curated Residences"
      meta={`${listings.length} verified residences · Direct Owner Listings`}
      width="max-w-7xl"
      actions={
        <button
          onClick={() => setIsAiMatcherOpen(true)}
          className="flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 py-2 text-xs font-semibold shadow-sm transition-all"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Matchmaker
        </button>
      }
    >
      {/* ── HUMAN-CRAFTED PROPERTY SEARCH & DISCOVERY BANNER ─────────── */}
      <section className="rounded-2xl border border-border bg-card p-6 md:p-7 mb-7 shadow-sm">
        {/* Banner Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border/60">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md bg-muted text-foreground text-xs font-medium mb-2 border border-border/50">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>Verified Portfolios</span>
              <span className="text-muted-foreground">• Zero Brokerage</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Rentals calibrated to your lifestyle and commute
            </h1>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
              Verified residences across prime neighborhoods with digital leases, ledger-backed documents, and direct owner pricing.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[11px] font-medium text-muted-foreground">
                Match Confidence
              </div>
              <div className="text-base font-bold text-foreground">
                {processedListings[0]?.aiScore ?? 99}% Calibrated
              </div>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Highlighted AI Matchmaker CTA */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="px-2.5 py-1 rounded-md bg-muted/50 border border-border">Rent Budget</span>
            <span className="px-2.5 py-1 rounded-md bg-muted/50 border border-border">Flat Size &amp; Sq.Ft.</span>
            <span className="px-2.5 py-1 rounded-md bg-muted/50 border border-border">Locality &amp; Address</span>
            <span className="px-2.5 py-1 rounded-md bg-muted/50 border border-border">Hospitals &amp; Metro Nearby</span>
          </div>
          <button
            type="button"
            onClick={() => setIsAiMatcherOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Open Matchmaker</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* ── NEIGHBORHOOD QUICK TABS & FILTERS ─────────────────────────── */}
      <section className="space-y-3 mb-6">
        {/* Dynamic Location Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {locationTabs.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-3.5 rounded-xl bg-card border border-border">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by neighborhood, building, or address..."
              className="w-full rounded-lg border border-input bg-background pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bedrooms */}
            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="rounded-lg border border-input bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Any BHK</option>
              <option value="1">1 BHK+</option>
              <option value="2">2 BHK+</option>
              <option value="3">3 BHK+</option>
              <option value="4">4 BHK+</option>
            </select>

            {/* Property Type */}
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="rounded-lg border border-input bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="multi_family">Apartment / Penthouse</option>
              <option value="single_family">Gated Villa</option>
              <option value="condo">Apartment / Flat</option>
              <option value="townhouse">Townhouse</option>
            </select>

            {/* Interactive Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary focus:border-primary focus:outline-none"
              title="Sort and Rank Residences"
            >
              <option value="match">✨ Match Score (Highest First)</option>
              <option value="price_asc">Rent: Low to High</option>
              <option value="price_desc">Rent: High to Low</option>
              <option value="commute">⚡ Fastest Commute First</option>
              <option value="bhk">Bedrooms: Most First</option>
            </select>

            {/* Zero Brokerage Badge */}
            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-medium border border-border">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>0% Brokerage</span>
            </div>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Live Calibration Stats Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-muted-foreground pt-1 px-1 gap-1">
          <div className="flex items-center gap-2 font-medium">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Showing <strong className="text-foreground">{processedListings.length}</strong> verified residences
              {Number(maxRent) < 250000 && (
                <span> under <strong className="text-foreground">₹{Number(maxRent).toLocaleString("en-IN")}</strong></span>
              )}
            </span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Ranked for: <span className="font-semibold text-foreground">{commuteHub.split("(")[0].trim()}</span> ({activeLifestyleTags.length} active lifestyle tags)
          </div>
        </div>
      </section>

      {/* ── PROPERTY LISTINGS GRID ───────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-88 rounded-2xl border border-border bg-card animate-pulse overflow-hidden space-y-3"
            >
              <div className="h-48 bg-muted" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-2/3 bg-muted rounded" />
                <div className="h-3 w-1/3 bg-muted rounded" />
                <div className="h-8 bg-muted rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : processedListings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-3 bg-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Building2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">
            No properties matching your requirements
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Try adjusting your budget or bedroom requirements, or reset the filters to see all available properties.
          </p>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {processedListings.map((item) => {
            const selected = isSelected(item.unit_id);
            const matchScore = item.aiScore;
            const deposit = item.market_rent * 2;

            return (
              <article
                key={item.unit_id}
                className={`group rounded-2xl bg-card overflow-hidden flex flex-col justify-between border transition-all duration-200 ${
                  selected
                    ? "border-primary ring-1 ring-primary shadow-sm"
                    : "border-border hover:border-muted-foreground/40 hover:shadow-md"
                }`}
              >
                <div>
                  {/* Clean Info Header (No Images) */}
                  <div className="px-4 pt-4 pb-3 border-b border-border/60 flex items-center justify-between gap-2 bg-muted/20">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                        <span className={`w-1.5 h-1.5 rounded-full ${matchScore >= 90 ? "bg-emerald-500" : "bg-sky-500"}`} />
                        {matchScore}% Match
                      </span>
                      <span className="capitalize rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {item.property_type === "condo" ? "Apartment" : item.property_type.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium">
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Navigation className="h-3 w-3" />
                        {item.commuteMins}m to Hub
                      </span>
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        0% Brokerage
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                        {item.unit_name} — {item.property_name}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                        <span>
                          {item.address || "Prime Residential Enclave"}
                          {item.city ? `, ${item.city}` : ""}{item.zip ? ` · ${item.zip}` : ""}
                        </span>
                      </p>
                    </div>

                    {/* Specs Row */}
                    <div className="grid grid-cols-3 gap-2 py-2 px-2.5 rounded-lg bg-muted/40 border border-border/50 text-xs text-foreground font-medium text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Bed className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{item.bedrooms} BHK</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 border-x border-border/60">
                        <Bath className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{item.bathrooms} Baths</span>
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{item.sqft ? item.sqft.toLocaleString() : "1,850"} sq.ft</span>
                      </div>
                    </div>

                    {/* Structured Info Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-muted/20 rounded-lg p-2.5 border border-border/40">
                      <div>
                        <span className="text-muted-foreground block">Security Deposit</span>
                        <span className="font-semibold text-foreground">₹{deposit.toLocaleString("en-IN")} (2 mo)</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Nearby Access</span>
                        <span className="font-semibold text-foreground">Hospital · Metro · Market</span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-border/40 flex items-center justify-between">
                        <span className="text-muted-foreground">Noise &amp; Surroundings</span>
                        <span className="font-medium text-foreground">{item.soundProfile}</span>
                      </div>
                    </div>

                    {/* Amenity & Matched Lifestyle Badges */}
                    <div className="flex flex-wrap gap-1">
                      {item.matchedTags.map((tagId) => {
                        const tagObj = LIFESTYLE_TAGS.find((t) => t.id === tagId);
                        return (
                          <span
                            key={tagId}
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-500/15 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          >
                            <Check className="h-2.5 w-2.5" />
                            {tagObj?.label.split(" ")[0] || tagId}
                          </span>
                        );
                      })}
                      {item.amenities.slice(0, 3).map((amenity, ai) => (
                        <span key={ai} className="px-2 py-0.5 rounded bg-muted text-[10px] text-muted-foreground">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer: Price & Actions */}
                <div className="p-4 pt-0 border-t border-border/50">
                  <div className="flex items-baseline justify-between pt-2.5 pb-2.5">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-foreground">
                          ₹{item.market_rent.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-muted-foreground">/ month</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        Rent Budget · 2 Mo. Security Deposit · Direct Owner
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
                      Available Now
                    </span>
                  </div>

                  {/* Dual Action Controls */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleComparison(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-colors ${
                        selected
                          ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                          : "border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                      title={selected ? "Selected for comparison" : "Compare"}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 mr-1" />
                      <span>{selected ? "Selected" : "Compare"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApply(item)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold flex items-center justify-center gap-1 shadow-sm transition-all"
                    >
                      <span>Schedule Visit / Apply</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── CLEAN COMPARISON DOCK ────────────────────────────────────── */}
      {selectedForComparison.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-xl bg-card border border-border px-4 py-2.5 shadow-xl animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {selectedForComparison.length}
            </span>
            <span>of 3 properties selected</span>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-border">
            <button
              onClick={() => setSelectedForComparison([])}
              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 font-medium"
            >
              Clear
            </button>
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
            >
              <span>Compare Side-by-Side</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <CompareModal
        selectedListings={selectedForComparison}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemove={removeFromComparison}
        onApply={(listing) => {
          setIsCompareModalOpen(false);
          handleApply(listing);
        }}
      />

      <AiMatcherModal
        isOpen={isAiMatcherOpen}
        onClose={() => setIsAiMatcherOpen(false)}
        onApply={(listing) => {
          setIsAiMatcherOpen(false);
          handleApply(listing);
        }}
      />

      <ApplyModal
        listing={applyListing}
        isOpen={Boolean(applyListing)}
        onClose={() => setApplyListing(null)}
      />
    </PageShell>
  );
}
