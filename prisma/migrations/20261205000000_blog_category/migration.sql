ALTER TABLE "Blog" ADD COLUMN "category" TEXT NOT NULL DEFAULT '';

UPDATE "Blog"
SET "category" = CASE "slug"
    WHEN 'maximize-ecommerce-conversions' THEN 'Digital Marketing'
    WHEN 'future-of-seo-2024' THEN 'SEO'
    WHEN 'building-scalable-apps' THEN 'Website Development'
END
WHERE "slug" IN ('maximize-ecommerce-conversions', 'future-of-seo-2024', 'building-scalable-apps');
