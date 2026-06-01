-- 创建 sacred_sites 表
CREATE TABLE sacred_sites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  coordinates JSONB NOT NULL,
  myth TEXT NOT NULL,
  history TEXT NOT NULL,
  practice TEXT NOT NULL,
  films JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以提升查询性能
CREATE INDEX idx_sacred_sites_name ON sacred_sites(name);
CREATE INDEX idx_sacred_sites_location ON sacred_sites(location);

-- 启用 Row Level Security (RLS)
ALTER TABLE sacred_sites ENABLE ROW LEVEL SECURITY;

-- 创建公开读取策略（任何人都可以读取）
CREATE POLICY "Enable read access for all users"
ON sacred_sites FOR SELECT
USING (true);

-- 创建认证用户写入策略（可选，如果需要管理功能）
CREATE POLICY "Enable insert for authenticated users only"
ON sacred_sites FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only"
ON sacred_sites FOR UPDATE
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users only"
ON sacred_sites FOR DELETE
USING (auth.role() = 'authenticated');
