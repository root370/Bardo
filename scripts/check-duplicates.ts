import { SACRED_SITES } from '../lib/sacred-sites';

const ids = SACRED_SITES.map(s => s.id);
const uniqueIds = new Set(ids);

console.log('Total sites:', ids.length);
console.log('Unique IDs:', uniqueIds.size);

if (ids.length !== uniqueIds.size) {
  console.log('\n❌ 发现重复的 ID:');
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  console.log(duplicates);

  // 找出所有重复的 ID
  const idCounts = new Map<string, number>();
  ids.forEach(id => {
    idCounts.set(id, (idCounts.get(id) || 0) + 1);
  });

  console.log('\nID 出现次数:');
  idCounts.forEach((count, id) => {
    if (count > 1) {
      console.log(`  ${id}: ${count} 次`);
    }
  });
} else {
  console.log('✅ 没有重复的 ID');
}

console.log('\n所有圣地 ID:');
ids.forEach((id, index) => {
  console.log(`  ${index + 1}. ${id}`);
});
