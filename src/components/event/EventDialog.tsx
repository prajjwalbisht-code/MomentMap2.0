"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useRecommendations, useGenerateEvent, useMarketingContent } from "@/hooks/use-events";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import {
    Loader2, Sparkles, MapPin, Calendar as CalendarIcon,
    Shirt, Megaphone, Gift, ChevronLeft, ChevronRight,
    Smartphone, Share2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Event } from "@shared/schema";

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────
interface EventDialogProps {
    dateStr: string | null;
    events: Event[];           // All events for the selected date
    isOpen: boolean;
    onClose: () => void;
}

type ModalTab = "outfit" | "marketing" | "gifting";

// ─────────────────────────────────────────────────────────────
// Fashion Aesthetics Pills
// ─────────────────────────────────────────────────────────────
function AestheticPills({ event }: { event: Event }) {
    const pills: string[] = [];

    if (event.fashionKeywords?.mood?.length) pills.push(...event.fashionKeywords.mood);
    if (event.fashionKeywords?.styles?.length) {
        for (const s of event.fashionKeywords.styles) {
            if (!pills.includes(s)) pills.push(s);
        }
    }
    if (event.fashionKeywords?.colors?.length) {
        for (const c of event.fashionKeywords.colors) {
            if (!pills.includes(c)) pills.push(c);
        }
    }
    if (event.fashionKeywords?.designs?.length) {
        for (const d of event.fashionKeywords.designs) {
            if (!pills.includes(d)) pills.push(d);
        }
    }
    if (event.fashionKeywords?.materials?.length) {
        for (const m of event.fashionKeywords.materials) {
            if (!pills.includes(m)) pills.push(m);
        }
    }
    if (Array.isArray(event.vibe)) {
        for (const v of event.vibe as string[]) {
            if (!pills.includes(v)) pills.push(v);
        }
    }

    if (!pills.length) return null;

    return (
        <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">
                Fashion Aesthetics
            </p>
            <div className="flex flex-wrap gap-1.5">
                {pills.map((p, i) => (
                    <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-medium border border-primary/20"
                    >
                        {p}
                    </span>
                ))}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Event Switcher (top-right of modal header)
// ─────────────────────────────────────────────────────────────
function EventSwitcher({
    events, activeIndex, onSelect,
}: {
    events: Event[];
    activeIndex: number;
    onSelect: (i: number) => void;
}) {
    if (events.length <= 1) return null;

    return (
        <div className="flex items-center gap-1 bg-muted/70 rounded-full px-1 py-1 border border-border/50">
            <button
                onClick={() => onSelect(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
                className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-background disabled:opacity-30 transition"
            >
                <ChevronLeft className="w-3 h-3" />
            </button>

            {events.map((_, i) => (
                <button
                    key={i}
                    onClick={() => onSelect(i)}
                    className={`w-6 h-6 rounded-full text-[11px] font-bold transition-all ${i === activeIndex
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                >
                    {i + 1}
                </button>
            ))}

            <button
                onClick={() => onSelect(Math.min(events.length - 1, activeIndex + 1))}
                disabled={activeIndex === events.length - 1}
                className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-background disabled:opacity-30 transition"
            >
                <ChevronRight className="w-3 h-3" />
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Outfit Tab
// ─────────────────────────────────────────────────────────────
function OutfitTab({ event, dateStr }: { event: Event; dateStr: string }) {
    const [vibe, setVibe] = useState("all");
    const { data: recs, isLoading } = useRecommendations(dateStr, vibe, event.id);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-display font-bold text-base">Curated For You</h4>
                <div className="flex gap-1 bg-muted/50 rounded-full p-1">
                    {["all", "party", "casual", "festive"].map(t => (
                        <button
                            key={t}
                            onClick={() => setVibe(t)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${vibe === t
                                ? "bg-primary text-primary-foreground shadow"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-10">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    <AnimatePresence mode="popLayout">
                        {(recs ?? []).map((p: any, idx: number) => (
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: idx * 0.04 }}
                            >
                                <ProductCard product={p} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {!(recs ?? []).length && (
                        <div className="col-span-2 py-10 text-center text-muted-foreground text-sm">
                            No outfit matches for this event yet.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Marketing Card
// ─────────────────────────────────────────────────────────────
function MktCard({ icon: Icon, title, children }: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-card border border-border/60 rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                </div>
                <h4 className="font-display font-bold text-sm">{title}</h4>
            </div>
            {children}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Marketing Campaign Tab
// ─────────────────────────────────────────────────────────────
function MarketingTab({ event }: { event: Event }) {
    const { data: mkt, isLoading } = useMarketingContent(event.id);

    // Fallback when AI data not available (no OpenAI key)
    const colors = event.fashionKeywords?.colors ?? [];
    const mood = event.fashionKeywords?.mood ?? [];
    const styles = event.fashionKeywords?.styles ?? [];

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-14 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground animate-pulse">Generating campaign ideas…</p>
        </div>
    );

    // Use AI data if available, otherwise build from fashion keywords
    const appHeadline = mkt?.app?.headline ?? `${event.name} — Dress the Moment`;
    const appSubtext = mkt?.app?.subtext ?? `Shop curated ${styles[0] ?? "fashion"} looks in ${colors.slice(0, 2).join(" & ") || "seasonal hues"}.`;
    const appCta = mkt?.app?.cta ?? "Shop Now";
    const appTarget = mkt?.app?.targetSegment ?? "Gen Z fashion lovers in metros";
    const appPush = mkt?.app?.pushNotification ?? `✨ ${event.name} is here — find your perfect look!`;

    const socialCaption = mkt?.social?.caption ?? `${mood[0] ? `Feeling ${mood[0]}? ` : ""}Celebrate ${event.name} in style. 💜 Shop our curated edit now.`;
    const socialHook = mkt?.social?.reelHook ?? `POV: You found the perfect outfit for ${event.name} ✨`;
    const socialHashtags = mkt?.social?.hashtags ?? [`#${event.name.replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, "")}`, "#FashionCalendar", "#MomentMap", "#OOTD", "#BengaluruFashion"];
    const contentIdeas = mkt?.social?.contentIdeas ?? [
        `"Get ready with me for ${event.name}" reel`,
        `Before/after styling video for the ${event.eventType} look`,
        `Aesthetic flat-lay featuring ${colors.slice(0, 2).join(", ") || "seasonal"} palette`,
    ];

    return (
        <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
                {/* Marketing — App */}
                <MktCard icon={Smartphone} title="Marketing — App">
                    <div className="space-y-3 text-sm">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Headline</p>
                            <p className="font-semibold">{appHeadline}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Subtext</p>
                            <p className="text-xs text-muted-foreground">{appSubtext}</p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                                CTA: {appCta}
                            </span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Target Segment</p>
                            <p className="text-xs text-muted-foreground">{appTarget}</p>
                        </div>
                        <div className="bg-muted/50 rounded-xl p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Push Notification</p>
                            <p className="text-xs italic">🔔 {appPush}</p>
                        </div>
                    </div>
                </MktCard>

                {/* Marketing — Social Media */}
                <MktCard icon={Share2} title="Marketing — Social Media">
                    <div className="space-y-3 text-sm">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Caption</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">{socialCaption}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Reel Hook</p>
                            <p className="text-sm font-semibold">"{socialHook}"</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Hashtags</p>
                            <div className="flex flex-wrap gap-1">
                                {socialHashtags.map((tag: string, i: number) => (
                                    <span key={i} className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                        {tag.startsWith("#") ? tag : `#${tag}`}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Content Ideas</p>
                            <ul className="space-y-1">
                                {contentIdeas.map((idea: string, i: number) => (
                                    <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                                        <span className="text-primary font-bold">·</span>{idea}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </MktCard>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Gifting Tab
// ─────────────────────────────────────────────────────────────
function GiftingTab({ event }: { event: Event }) {
    const colors = event.fashionKeywords?.colors ?? [];
    const mood = event.fashionKeywords?.mood ?? [];

    return (
        <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/15 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                    <Gift className="w-4 h-4 text-primary" />
                    <h4 className="font-display font-bold">Gifting Guide — {event.name}</h4>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                    Curated gifting suggestions based on the event's aesthetic and audience.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                    {[
                        {
                            title: "Signature Colour Sets",
                            desc: `Gift sets in ${colors.slice(0, 3).join(", ") || "festive hues"} — perfect for the occasion's palette.`,
                        },
                        {
                            title: "Mood-Matched Accessories",
                            desc: `Accessories evoking ${mood.slice(0, 2).join(" & ") || "the festive spirit"}.`,
                        },
                        {
                            title: "Experience Vouchers",
                            desc: "Styling sessions, wardrobe makeovers, or curated look-books.",
                        },
                        {
                            title: "Bundled Gift Hampers",
                            desc: "Apparel + accessories + care hampers curated for the event mood.",
                        },
                    ].map((item, i) => (
                        <div key={i} className="bg-card border border-border/50 rounded-xl p-4">
                            <p className="font-semibold text-sm">{item.title}</p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// Main EventDialog
// ─────────────────────────────────────────────────────────────
export function EventDialog({ dateStr, events, isOpen, onClose }: EventDialogProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [activeTab, setActiveTab] = useState<ModalTab>("outfit");
    const generateEvent = useGenerateEvent();

    // Reset state when dialog opens / date changes
    useEffect(() => {
        setActiveIndex(0);
        setActiveTab("outfit");
    }, [dateStr, isOpen]);

    const event: Event | undefined = events[activeIndex];
    const hasGifting = !!(event?.intents?.includes("gifting"));

    const tabs = [
        { id: "outfit" as ModalTab, label: "Outfit", icon: Shirt },
        { id: "marketing" as ModalTab, label: "Marketing Campaign", icon: Megaphone },
        ...(hasGifting ? [{ id: "gifting" as ModalTab, label: "Gifting", icon: Gift }] : []),
    ];

    // Reset active tab when switching events (gifting may appear/disappear)
    const handleEventSwitch = (i: number) => {
        setActiveIndex(i);
        setActiveTab("outfit");
    };

    const handleGenerate = async () => {
        if (!dateStr) return;
        await generateEvent.mutateAsync({ date: dateStr });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto font-body">
                {!events.length ? (
                    /* No events — offer AI generation */
                    <div className="text-center py-20 space-y-4">
                        <h3 className="text-xl font-display font-bold">No events for this day.</h3>
                        <p className="text-muted-foreground">Want our AI to simulate an event for you?</p>
                        <Button
                            onClick={handleGenerate}
                            disabled={generateEvent.isPending}
                            className="rounded-full px-8 shadow-xl shadow-primary/20"
                        >
                            {generateEvent.isPending
                                ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                : <Sparkles className="w-4 h-4 mr-2" />}
                            Generate Custom Plan
                        </Button>
                    </div>
                ) : !event ? null : (
                    <div className="space-y-5">
                        {/* ── Header ── */}
                        <div className="flex items-start justify-between gap-4">
                            {/* Left: date + title + aesthetics */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 text-primary mb-1">
                                    <CalendarIcon className="w-3.5 h-3.5" />
                                    <span className="text-[11px] font-semibold uppercase tracking-wider">
                                        {dateStr
                                            ? format(new Date(dateStr + "T00:00:00"), "EEEE, MMMM do, yyyy")
                                            : ""}
                                    </span>
                                </div>

                                <DialogTitle className="text-2xl md:text-3xl font-display leading-tight">
                                    {event.name}
                                </DialogTitle>

                                <div className="flex items-center gap-1 text-muted-foreground mt-0.5 mb-2">
                                    <MapPin className="w-3 h-3" />
                                    <span className="text-xs">Bengaluru</span>
                                </div>

                                {/* Fashion Aesthetics pills — directly under title */}
                                <AestheticPills event={event} />
                            </div>

                            {/* Right: AI badge + event switcher */}
                            <div className="flex flex-col items-end gap-2 shrink-0">
                                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold border border-primary/20 whitespace-nowrap">
                                    AI Analyzed
                                </span>
                                <EventSwitcher
                                    events={events}
                                    activeIndex={activeIndex}
                                    onSelect={handleEventSwitch}
                                />
                            </div>
                        </div>

                        {/* Description */}
                        {event.description && (
                            <p className="text-sm text-muted-foreground leading-relaxed border-l-2 border-primary/30 pl-3">
                                {event.description}
                            </p>
                        )}

                        {/* ── Tab Selector ── */}
                        <div className="flex gap-1 bg-muted/40 rounded-full p-1 w-fit">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === tab.id
                                        ? "bg-primary text-primary-foreground shadow"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    <tab.icon className="w-3 h-3" />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* ── Tab Content ── */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${activeTab}-${event.id}`}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.18 }}
                            >
                                {activeTab === "outfit" && <OutfitTab event={event} dateStr={dateStr ?? ""} />}
                                {activeTab === "marketing" && <MarketingTab event={event} />}
                                {activeTab === "gifting" && <GiftingTab event={event} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
