import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
// ── Helper ────────────────────────────────────────────────────────────────────
function episodes(seasonNum, count, imgSeed) {
    return Array.from({ length: count }, (_, i) => ({
        title: `Episode ${i + 1}`,
        description: "The tension rises as alliances are tested and new enemies emerge from the shadows. A critical decision must be made that changes everything.",
        thumbnailUrl: `https://picsum.photos/seed/${imgSeed + i}/400/225`,
        videoUrl: "",
        duration: `${40 + ((imgSeed + i) % 20)}m`,
        order: i,
    }));
}
function seasons(count, imgSeed) {
    return Array.from({ length: count }, (_, i) => ({
        number: i + 1,
        title: `Season ${i + 1}`,
        episodes: { create: episodes(i + 1, 8, imgSeed + i * 10) },
    }));
}
// ── Catalog Data ──────────────────────────────────────────────────────────────
const CATALOG = [
    {
        title: "Empire of Sand",
        description: "In the vast deserts of the 13th century, a young warrior rises to unite the tribes against an impending invasion from the East.",
        thumbnailUrl: "https://picsum.photos/seed/empire/600/340",
        posterUrl: "https://picsum.photos/seed/empire-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/empire-hero/1920/1080",
        rating: "TV-14",
        year: 2023,
        matchScore: 98,
        trending: true,
        published: true,
        tags: ["Historical", "Action", "Drama"],
        cast: ["Ahmed Al-Fayed", "Sarah Miller", "John Doe"],
        seasons: seasons(3, 100),
    },
    {
        title: "The Sultan's Choice",
        description: "Palace intrigue reaches a boiling point when the Sultan falls ill without a named heir. The factions within the harem plot for power.",
        thumbnailUrl: "https://picsum.photos/seed/sultan/600/340",
        posterUrl: "https://picsum.photos/seed/sultan-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/sultan-hero/1920/1080",
        rating: "TV-MA",
        year: 2022,
        matchScore: 95,
        trending: true,
        published: true,
        tags: ["Drama", "History", "Romance"],
        cast: ["Leyla Yilmaz", "Murat Kaya"],
        seasons: seasons(2, 200),
    },
    {
        title: "Crimson Dagger",
        description: "An elite assassin order in ancient Anatolia faces a moral dilemma when their grandmaster betrays their creed.",
        thumbnailUrl: "https://picsum.photos/seed/dagger/600/340",
        posterUrl: "https://picsum.photos/seed/dagger-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/dagger-hero/1920/1080",
        rating: "TV-MA",
        year: 2024,
        matchScore: 88,
        trending: false,
        published: true,
        tags: ["Action", "Thriller", "Mystery"],
        cast: ["Kenan Imir", "Cansu Dere"],
        seasons: seasons(1, 300),
    },
    {
        title: "The Silk Road",
        description: "Merchants, thieves, and spies cross paths on the legendary trade route, weaving a tapestry of greed and survival.",
        thumbnailUrl: "https://picsum.photos/seed/silk/600/340",
        posterUrl: "https://picsum.photos/seed/silk-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/silk-hero/1920/1080",
        rating: "TV-PG",
        year: 2021,
        matchScore: 92,
        trending: true,
        published: true,
        tags: ["Adventure", "History"],
        cast: ["Omar Sy", "Benedict Wong"],
        seasons: seasons(4, 400),
    },
    {
        title: "Istanbul Nights",
        description: "A modern-day noir thriller set in the bustling streets of Istanbul, where a detective uncovers a conspiracy spanning centuries.",
        thumbnailUrl: "https://picsum.photos/seed/istanbul/600/340",
        posterUrl: "https://picsum.photos/seed/istanbul-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/istanbul-hero/1920/1080",
        rating: "TV-MA",
        year: 2023,
        matchScore: 85,
        trending: false,
        published: true,
        tags: ["Crime", "Thriller", "Modern"],
        cast: ["Kivanc Tatlitug", "Tuba Buyukustun"],
        seasons: seasons(2, 500),
    },
    {
        title: "Voices of Andalusia",
        description: "A poetic retelling of the fall of Granada, focusing on the cultural and scientific achievements of the era.",
        thumbnailUrl: "https://picsum.photos/seed/andalusia/600/340",
        posterUrl: "https://picsum.photos/seed/andalusia-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/andalusia-hero/1920/1080",
        rating: "TV-G",
        year: 2020,
        matchScore: 90,
        trending: false,
        published: true,
        tags: ["Documentary", "History"],
        cast: ["Morgan Freeman (Narrator)"],
        seasons: seasons(1, 600),
    },
    {
        title: "Desert Falcon",
        description: "A young bedouin discovers an ancient technology buried in the sands that could change the fate of his tribe.",
        thumbnailUrl: "https://picsum.photos/seed/falcon/600/340",
        posterUrl: "https://picsum.photos/seed/falcon-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/falcon-hero/1920/1080",
        rating: "TV-14",
        year: 2024,
        matchScore: 78,
        trending: true,
        published: true,
        tags: ["Sci-Fi", "Adventure"],
        cast: ["Rami Malek"],
        seasons: seasons(1, 700),
    },
    {
        title: "The Last Caliphate",
        description: "A deep dive into the political maneuvers during the final years of the Ottoman Empire.",
        thumbnailUrl: "https://picsum.photos/seed/caliphate/600/340",
        posterUrl: "https://picsum.photos/seed/caliphate-poster/300/450",
        heroImageUrl: "https://picsum.photos/seed/caliphate-hero/1920/1080",
        rating: "TV-14",
        year: 2019,
        matchScore: 94,
        trending: false,
        published: true,
        tags: ["History", "Politics", "Drama"],
        cast: ["Halit Ergenc"],
        seasons: seasons(5, 800),
    },
];
// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
    console.log("🌱 Seeding database…\n");
    // ── Admin user ──────────────────────────────────────────────────────────────
    const password = process.env.ADMIN_PASSWORD ?? "hilalstream_admin_2024";
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.adminUser.upsert({
        where: { username: "admin" },
        create: { username: "admin", passwordHash },
        update: { passwordHash },
    });
    console.log(`✅ Admin user  →  username: admin  |  password: ${password}`);
    // ── Series ──────────────────────────────────────────────────────────────────
    console.log("\n🎬 Seeding catalog…");
    for (const item of CATALOG) {
        const { tags, cast, seasons: itemSeasons, ...seriesData } = item;
        // Resolve / create tag records
        const tagRecords = await Promise.all(tags.map((name) => prisma.tag.upsert({ where: { name }, create: { name }, update: {} })));
        // Resolve / create cast records
        const castRecords = await Promise.all(cast.map((name) => prisma.castMember.upsert({
            where: { name },
            create: { name },
            update: {},
        })));
        // Upsert series by title (idempotent re-seed)
        const existing = await prisma.series.findFirst({
            where: { title: seriesData.title },
        });
        if (existing) {
            // Update meta only — don't recreate seasons/episodes on re-seed
            await prisma.series.update({
                where: { id: existing.id },
                data: { ...seriesData },
            });
            console.log(`  ↻  Updated  "${seriesData.title}"`);
        }
        else {
            await prisma.series.create({
                data: {
                    ...seriesData,
                    tags: { create: tagRecords.map((t) => ({ tagId: t.id })) },
                    cast: { create: castRecords.map((c) => ({ castMemberId: c.id })) },
                    seasons: {
                        create: itemSeasons.map((s) => ({
                            number: s.number,
                            title: s.title,
                            episodes: s.episodes,
                        })),
                    },
                },
            });
            console.log(`  ✓  Created  "${seriesData.title}"`);
        }
    }
    const total = await prisma.series.count();
    console.log(`\n✅ Catalog seeded  →  ${total} series in database`);
    // ── Sections (Homepage) ─────────────────────────────────────────────────────
    console.log("\n📺 Seeding homepage sections…");
    const SECTIONS = [
        { title: "Trending Now", order: 0, isPortrait: false },
        { title: "Epic Historical Dramas", order: 1, isPortrait: true },
        { title: "Action Packed", order: 2, isPortrait: false },
        { title: "Critically Acclaimed Dramas", order: 3, isPortrait: false },
    ];
    for (const s of SECTIONS) {
        await prisma.section.upsert({
            where: { id: s.order + 1 }, // Just use order + 1 as roughly static ID for seed
            create: { id: s.order + 1, ...s },
            update: s,
        });
    }
    // Attach some items to sections based on tags
    // 1. Trending
    const trendingSeries = await prisma.series.findMany({
        where: { trending: true },
    });
    for (let i = 0; i < trendingSeries.length; i++) {
        await prisma.sectionItem.upsert({
            where: { id: i + 1 },
            create: {
                id: i + 1,
                sectionId: 1,
                order: i,
                seriesId: trendingSeries[i].id,
            },
            update: { sectionId: 1, order: i, seriesId: trendingSeries[i].id },
        });
    }
    // 2. Historical
    const historySeries = await prisma.series.findMany({
        where: { tags: { some: { tag: { name: "History" } } } },
    });
    for (let i = 0; i < historySeries.length; i++) {
        await prisma.sectionItem.upsert({
            where: { id: 100 + i },
            create: {
                id: 100 + i,
                sectionId: 2,
                order: i,
                seriesId: historySeries[i].id,
            },
            update: { sectionId: 2, order: i, seriesId: historySeries[i].id },
        });
    }
    // 3. Action
    const actionSeries = await prisma.series.findMany({
        where: { tags: { some: { tag: { name: "Action" } } } },
    });
    for (let i = 0; i < actionSeries.length; i++) {
        await prisma.sectionItem.upsert({
            where: { id: 200 + i },
            create: {
                id: 200 + i,
                sectionId: 3,
                order: i,
                seriesId: actionSeries[i].id,
            },
            update: { sectionId: 3, order: i, seriesId: actionSeries[i].id },
        });
    }
    // 4. Drama
    const dramaSeries = await prisma.series.findMany({
        where: { tags: { some: { tag: { name: "Drama" } } } },
    });
    for (let i = 0; i < dramaSeries.length; i++) {
        await prisma.sectionItem.upsert({
            where: { id: 300 + i },
            create: {
                id: 300 + i,
                sectionId: 4,
                order: i,
                seriesId: dramaSeries[i].id,
            },
            update: { sectionId: 4, order: i, seriesId: dramaSeries[i].id },
        });
    }
    console.log(`✅ Sections seeded`);
    console.log("\n   → Admin panel:  http://localhost:5173/admin");
    console.log("   → Public site:  http://localhost:5173/\n");
}
main()
    .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
