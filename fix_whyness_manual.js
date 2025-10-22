// Fix WHYNESS quest URL - remove duplicate www.
// Run this script with: SUPABASE_SERVICE_ROLE_KEY=your_key node fix_whyness_manual.js

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://ipdeztlhknzcjjtzjpri.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
  console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
  console.error('Run with: SUPABASE_SERVICE_ROLE_KEY=your_key node fix_whyness_manual.js');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixWhynessQuest() {
  try {
    console.log('🔍 Searching for WHYNESS quest with duplicate www...');
    
    // Find tasks with duplicate www. in instructions
    const { data: tasks, error: searchError } = await supabase
      .from('tasks')
      .select(`
        id,
        title,
        instructions_md,
        campaign_id,
        campaigns!inner(
          id,
          title,
          startup_id,
          startup_profiles!inner(
            id,
            name
          )
        )
      `)
      .ilike('instructions_md', '%www.www.%');

    if (searchError) {
      console.error('❌ Error searching for tasks:', searchError);
      return;
    }

    if (!tasks || tasks.length === 0) {
      console.log('✅ No tasks found with duplicate www. URLs');
      return;
    }

    console.log(`📋 Found ${tasks.length} task(s) with duplicate www. URLs:`);
    
    for (const task of tasks) {
      console.log(`\n🔧 Fixing task: "${task.title}"`);
      console.log(`   Campaign: ${task.campaigns.title}`);
      console.log(`   Startup: ${task.campaigns.startup_profiles.name}`);
      
      // Fix the duplicate www. in the instructions
      const fixedInstructions = task.instructions_md.replace(/https:\/\/www\.www\./g, 'https://www.');
      
      console.log(`   Before: ${task.instructions_md.substring(0, 100)}...`);
      console.log(`   After:  ${fixedInstructions.substring(0, 100)}...`);
      
      // Update the task
      const { error: updateError } = await supabase
        .from('tasks')
        .update({ instructions_md: fixedInstructions })
        .eq('id', task.id);

      if (updateError) {
        console.error(`❌ Error updating task ${task.id}:`, updateError);
      } else {
        console.log(`✅ Successfully fixed task ${task.id}`);
      }
    }

    console.log('\n🎉 WHYNESS quest URL fix completed!');
    
  } catch (error) {
    console.error('❌ Error fixing WHYNESS quest:', error);
  }
}

// Run the fix
fixWhynessQuest();
