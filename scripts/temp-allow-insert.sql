-- 临时允许匿名用户插入数据（用于数据导入）
-- 导入完成后应该删除此策略

-- 删除现有的插入策略
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON sacred_sites;

-- 创建允许所有人插入的临时策略
CREATE POLICY "Temporary: Enable insert for all users"
ON sacred_sites FOR INSERT
WITH CHECK (true);

-- 同样更新 UPDATE 策略
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON sacred_sites;

CREATE POLICY "Temporary: Enable update for all users"
ON sacred_sites FOR UPDATE
USING (true);

-- 注意：数据导入完成后，请在 Supabase 控制台运行以下 SQL 恢复安全策略：
/*
DROP POLICY IF EXISTS "Temporary: Enable insert for all users" ON sacred_sites;
DROP POLICY IF EXISTS "Temporary: Enable update for all users" ON sacred_sites;

CREATE POLICY "Enable insert for authenticated users only"
ON sacred_sites FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only"
ON sacred_sites FOR UPDATE
USING (auth.role() = 'authenticated');
*/
