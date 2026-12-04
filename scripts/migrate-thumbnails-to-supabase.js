import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { CONCEPT_PORTFOLIO, PORTFOLIO_CATEGORIES } from '../src/data/portfolioData.js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
    console.log('1. Ensuring niche categories exist in Supabase...');
    const targetCategories = PORTFOLIO_CATEGORIES.filter((c) => c !== 'All Work');
    const { data: existingCats, error: catErr } = await supabase
        .from('categories')
        .select('id, name');

    if (catErr) {
        throw new Error(`Failed reading categories: ${catErr.message}`);
    }

    const existingNames = new Set((existingCats || []).map((c) => c.name));
    for (const cat of targetCategories) {
        if (!existingNames.has(cat)) {
            const { error: insErr } = await supabase.from('categories').insert([{ name: cat }]);
            if (insErr) throw new Error(`Failed adding category "${cat}": ${insErr.message}`);
            console.log(`   + Added category: ${cat}`);
        } else {
            console.log(`   = Category exists: ${cat}`);
        }
    }

    console.log('2. Checking existing portfolio rows...');
    const { data: existingPort, error: portErr } = await supabase
        .from('portfolio')
        .select('id, title, category')
        .order('id', { ascending: true });

    if (portErr) {
        throw new Error(`Failed reading portfolio: ${portErr.message}`);
    }

    let nextId =
        existingPort && existingPort.length > 0
            ? Math.max(...existingPort.map((p) => Number(p.id) || 0)) + 1
            : 1;
    // Keep clean separation above existing rows
    if (nextId < 101) nextId = 101;

    const existingByTitle = new Map((existingPort || []).map((p) => [p.title, p]));
    const migratedRows = [];

    console.log('3. Uploading 12 thumbnail images to Supabase Storage (portfolio-assets)...');
    for (const item of CONCEPT_PORTFOLIO) {
        const localFile = path.join(process.cwd(), 'public', item.image.replace(/^\//, ''));
        if (!fs.existsSync(localFile)) {
            throw new Error(`Missing local thumbnail file: ${localFile}`);
        }

        const fileBuffer = fs.readFileSync(localFile);
        const fileName = path.basename(localFile);
        const storagePath = `concept-thumbnails/${fileName}`;

        const { error: upErr } = await supabase.storage
            .from('portfolio-assets')
            .upload(storagePath, fileBuffer, {
                contentType: 'image/jpeg',
                cacheControl: '3600',
                upsert: true,
            });

        if (upErr) {
            throw new Error(`Storage upload failed for ${fileName}: ${upErr.message}`);
        }

        const {
            data: { publicUrl },
        } = supabase.storage.from('portfolio-assets').getPublicUrl(storagePath);

        const existing = existingByTitle.get(item.title);
        const rowId = existing ? existing.id : nextId++;

        const descriptionWithMeta = `Concept Study (${item.creativeDirection}) — ${item.description} [Hook: "${item.hookText}"]`;

        migratedRows.push({
            id: rowId,
            title: item.title,
            category: item.category,
            description: descriptionWithMeta,
            image: publicUrl,
            images: [publicUrl],
            featuredInHero: item.featuredInHero,
        });

        console.log(`   ↑ Uploaded ${fileName} -> ID ${rowId}`);
    }

    console.log('4. Upserting 12 portfolio records into Supabase...');
    const dbPayload = migratedRows.map(({ featuredInHero, ...row }) => row);
    const { error: upsertErr } = await supabase.from('portfolio').upsert(dbPayload);
    if (upsertErr) {
        throw new Error(`Portfolio upsert failed: ${upsertErr.message}`);
    }
    console.log(`   ✓ Upserted ${dbPayload.length} thumbnail projects.`);

    console.log('5. Setting default Hero Spotlight selection in Supabase...');
    const spotlightIds = migratedRows
        .filter((r) => r.featuredInHero)
        .slice(0, 3)
        .map((r) => r.id);

    const { error: logErr } = await supabase.from('security_logs').insert([
        {
            type: 'hero_spotlight_config',
            details: { spotlightIds },
        },
    ]);

    if (logErr) {
        throw new Error(`Failed saving spotlight config: ${logErr.message}`);
    }

    console.log('   ✓ Hero Spotlight IDs saved:', spotlightIds);
    console.log('Migration complete!');
}

run().catch((err) => {
    console.error('Migration failed:', err.message);
    process.exit(1);
});
