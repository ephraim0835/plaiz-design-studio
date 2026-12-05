import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { STUDIO_CATEGORIES } from '../src/data/portfolioData.js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function syncCategories() {
    const { data: existing, error: readErr } = await supabase
        .from('categories')
        .select('id, name')
        .order('id', { ascending: true });

    if (readErr) {
        throw new Error(`Failed reading categories: ${readErr.message}`);
    }

    const existingNames = new Set((existing || []).map((c) => c.name));
    const toInsert = STUDIO_CATEGORIES.filter((name) => !existingNames.has(name));

    if (toInsert.length === 0) {
        console.log('All studio categories already exist in Supabase.');
    } else {
        for (const name of toInsert) {
            const { error: insErr } = await supabase.from('categories').insert([{ name }]);
            if (insErr) {
                throw new Error(`Failed inserting category "${name}": ${insErr.message}`);
            }
            console.log(`+ Added category: ${name}`);
        }
    }

    const { data: finalRows, error: finalErr } = await supabase
        .from('categories')
        .select('id, name')
        .order('id', { ascending: true });

    if (finalErr) {
        throw new Error(`Failed verifying categories: ${finalErr.message}`);
    }

    console.log('Current Supabase categories:', finalRows);
}

syncCategories().catch((err) => {
    console.error('Category sync failed:', err.message);
    process.exit(1);
});
