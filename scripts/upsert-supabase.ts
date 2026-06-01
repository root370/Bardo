/**
 * Supabase 数据更新/插入脚本（Upsert）
 *
 * 使用方法：
 * npx tsx scripts/upsert-supabase.ts
 */

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { SACRED_SITES } from '../lib/sacred-sites';

// 加载 .env.local 文件
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ 错误：未找到 Supabase 配置');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function upsertSupabase() {
  console.log('🌱 开始更新/插入数据到 Supabase...\n');

  try {
    // 检查现有数据
    const { data: existingData, error: fetchError } = await supabase
      .from('sacred_sites')
      .select('id');

    if (fetchError) {
      throw new Error(`获取现有数据失败: ${fetchError.message}`);
    }

    console.log(`📊 数据库中现有 ${existingData?.length || 0} 条记录`);
    console.log(`📥 准备导入 ${SACRED_SITES.length} 条圣地数据...\n`);

    // 使用 upsert 插入或更新数据
    const { data, error } = await supabase
      .from('sacred_sites')
      .upsert(SACRED_SITES, { onConflict: 'id' })
      .select();

    if (error) {
      throw new Error(`更新/插入数据失败: ${error.message}`);
    }

    console.log('✅ 数据导入成功！');
    console.log(`📊 共处理 ${data?.length || 0} 条记录\n`);

    // 显示导入的数据摘要
    if (data && data.length > 0) {
      console.log('已导入的圣地：');
      data.forEach((site: any) => {
        const name = site.name?.chinese || site.name?.english || site.id;
        console.log(`  - ${name} (${site.id})`);
      });
    }

  } catch (error) {
    console.error('❌ 导入失败:', error);
    process.exit(1);
  }
}

// 执行导入
upsertSupabase();
