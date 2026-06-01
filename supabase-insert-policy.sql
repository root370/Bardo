-- 临时允许匿名用户插入数据（用于数据导入）
CREATE POLICY "Enable insert for anon users temporarily"
ON sacred_sites FOR INSERT
WITH CHECK (true);

-- 导入完成后，可以删除此策略：
-- DROP POLICY "Enable insert for anon users temporarily" ON sacred_sites;
