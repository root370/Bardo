#!/usr/bin/env python3
"""
批量替换文件中的中文引号为英文引号
中文引号: " " ' '
英文引号: " " ' '
"""

import re
import sys
from pathlib import Path

def replace_chinese_quotes(file_path):
    """替换文件中的中文引号"""
    try:
        # 读取文件
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        original_content = content

        # 替换中文双引号为英文双引号
        content = content.replace('"', '"')
        content = content.replace('"', '"')

        # 替换中文单引号为英文单引号
        content = content.replace(''', "'")
        content = content.replace(''', "'")

        # 统计替换数量
        changes = len(original_content) - len(content) + len(content)
        if content != original_content:
            # 写回文件
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)

            # 统计具体替换了多少个
            left_double = original_content.count('"')
            right_double = original_content.count('"')
            left_single = original_content.count(''')
            right_single = original_content.count(''')

            total = left_double + right_double + left_single + right_single

            print(f"✅ 已处理: {file_path}")
            print(f"   - 替换了 {left_double} 个左双引号和 {right_double} 个右双引号")
            print(f"   - 替换了 {left_single} 个左单引号和 {right_single} 个右单引号")
            print(f"   - 总共替换: {total} 个中文引号")
            return total
        else:
            print(f"ℹ️  无需修改: {file_path}")
            return 0

    except Exception as e:
        print(f"❌ 错误: {file_path} - {e}")
        return 0

def main():
    if len(sys.argv) < 2:
        print("用法: python replace_chinese_quotes.py <文件路径>")
        print("示例: python replace_chinese_quotes.py lib/sacred-sites.ts")
        sys.exit(1)

    file_path = sys.argv[1]

    if not Path(file_path).exists():
        print(f"❌ 文件不存在: {file_path}")
        sys.exit(1)

    print(f"🔍 开始处理文件: {file_path}")
    print("=" * 50)

    total_replaced = replace_chinese_quotes(file_path)

    print("=" * 50)
    if total_replaced > 0:
        print(f"✨ 完成! 共替换 {total_replaced} 个中文引号")
    else:
        print("✨ 完成! 没有发现中文引号")

if __name__ == "__main__":
    main()
