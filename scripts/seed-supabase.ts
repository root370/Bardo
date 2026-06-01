/**
 * Supabase 数据导入脚本
 *
 * 使用方法：
 * 1. 在 Supabase 控制台创建 sacred_sites 表
 * 2. 配置 .env.local 中的 Supabase 凭证
 * 3. 运行: npx tsx scripts/seed-supabase.ts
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
  console.error('请确保 .env.local 文件中包含：');
  console.error('  NEXT_PUBLIC_SUPABASE_URL=...');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY=...');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seedSupabase() {
  console.log('🌱 开始导入数据到 Supabase...\n');

  try {
    // 清空现有数据（可选）
    console.log('🗑️  清空现有数据...');
    const { error: deleteError } = await supabase
      .from('sacred_sites')
      .delete()
      .neq('id', ''); // 删除所有记录

    if (deleteError) {
      console.warn('警告：清空数据时出错（表可能为空）:', deleteError.message);
    }

    // 插入新数据
    console.log(`📥 插入 ${SACRED_SITES.length} 条圣地数据...\n`);

    const { data, error } = await supabase
      .from('sacred_sites')
      .insert(SACRED_SITES)
      .select();

    if (error) {
      throw new Error(`插入数据失败: ${error.message}`);
    }

    console.log('✅ 数据导入成功！');
    console.log(`📊 共导入 ${data?.length || 0} 条记录\n`);

    // 显示导入的数据摘要
    if (data && data.length > 0) {
      console.log('导入的圣地：');
      data.forEach((site: { id: string; name: string; location: string }) => {
        console.log(`  - ${site.name} (${site.location})`);
      });
    }

  } catch (error) {
    console.error('❌ 导入失败:', error);
    process.exit(1);
  }
}

// 执行导入
seedSupabase();
