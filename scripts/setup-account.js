#!/usr/bin/env node
/**
 * Run the account setup SQL against your Supabase database.
 * Uses the SUPABASE_SECRET_KEY to bypass RLS and execute the setup.
 */

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupAccount() {
  try {
    console.log('📝 Reading setup-account.sql...');
    const sqlPath = path.join(process.cwd(), 'supabase', 'setup-account.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');

    console.log('🚀 Executing SQL setup on Supabase...\n');

    const { data, error } = await supabase.rpc('exec_sql', { sql });

    if (error) {
      // Try direct query if rpc doesn't work
      console.log('💡 Trying direct SQL execution...');
      const { data: result, error: directError } = await supabase.sql(sql);

      if (directError) {
        console.error('❌ SQL Setup Failed:', directError);
        console.error('\nTry running the SQL manually in Supabase Dashboard:');
        console.error('1. Go to SQL Editor');
        console.error('2. Create a new query');
        console.error('3. Paste the contents of supabase/setup-account.sql');
        console.error('4. Click Run');
        process.exit(1);
      }
      console.log('✅ SQL Setup Complete!');
    } else {
      console.log('✅ SQL Setup Complete!');
    }

    console.log('\n📊 Verifying setup...');
    const { data: tables, error: verifyError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (!verifyError) {
      console.log('✓ Found tables:', tables?.map(t => t.table_name).join(', '));
    }

    console.log('\n✨ Your account system is ready!');
    console.log('→ Next: npm run dev, then visit http://localhost:3000/account');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setupAccount();
