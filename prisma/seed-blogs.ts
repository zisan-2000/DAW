import { db } from "../lib/db";
import { AGENCY_CONFIG } from "../lib/content";
import { starterBlogs } from "./blog-posts";

const legacySlugs = [
  "suraksha-center-inauguration",
  "preparing-for-developmental-assessment",
  "understanding-individual-autism-support",
  "communication-in-everyday-routines",
  "occupational-therapy-daily-participation",
  "sensory-comfort-away-from-home",
  "playtime-without-pressure",
  "building-a-practical-home-plan",
  "preparing-for-inclusive-classroom",
  "making-therapy-reviews-meaningful",
  "coordinating-child-support-team",
];

export async function seedBlogs(replaceLegacy: boolean) {
  const data = starterBlogs.map(({ date, ...post }) => ({
    content: "",
    ...post,
    author: AGENCY_CONFIG.name,
    date: new Date(date),
  }));

  const result = await db.$transaction(async (tx) => {
    const removed = replaceLegacy
      ? await tx.blog.deleteMany({
          where: {
            OR: [
              {
                slug: { in: legacySlugs },
                author: "Suraksha Autism & Neuro Disorder Center",
              },
              {
                slug: { in: legacySlugs.map((slug) => `${slug}-bn`) },
                author: "সুরক্ষা অটিজম ও নিউরো ডিসঅর্ডার সেন্টার",
              },
            ],
          },
        })
      : { count: 0 };
    const added = await tx.blog.createMany({ data, skipDuplicates: true });
    let imagesAdded = 0;
    for (const { slug, image } of data) {
      const updated = await tx.blog.updateMany({
        where: { slug, image: "" },
        data: { image },
      });
      imagesAdded += updated.count;
    }
    return { removed: removed.count, added: added.count, imagesAdded };
  });

  console.log(`Blogs: ${result.added} added, ${result.imagesAdded} existing covers filled, ${result.removed} legacy posts removed.`);
}
