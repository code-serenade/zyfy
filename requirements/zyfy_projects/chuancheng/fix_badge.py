# -*- coding: utf-8 -*-
import os

folder = r"D:\code\博导中原扶阳全流程系统所需中间研究2扶阳知识传承基于i博导图片配中医"

count = 0
for root, dirs, files in os.walk(folder):
    for file in files:
        if file.endswith('.html'):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                original = content

                # 去掉通知图标的红圆和数字3
                content = content.replace('🔔<span class="badge">3</span>', '🔔')

                if content != original:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    count += 1
                    print(f"已修复: {file}")
            except Exception as e:
                print(f"错误: {e}")

print(f"\n修复 {count} 个文件")
