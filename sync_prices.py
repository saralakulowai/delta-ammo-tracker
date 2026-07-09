#!/usr/bin/env python3
"""
G.T.I. 弹药价格自动同步脚本

从 caiweilv/DeltaForcePrice API 获取实时子弹价格，
根据 data/mapping.json 映射到网站子弹名称，
更新 js/app.js 中的 PRICE_DATA 并自动推送到 GitHub。

用法：
    python sync_prices.py                     # 自动判断当前时间点
    python sync_prices.py --slot 3            # 手动指定时间点索引(0-6)
    python sync_prices.py --dry-run           # 仅打印更新内容，不写入文件

环境变量：
    GITHUB_TOKEN    GitHub Personal Access Token（用于推送）
"""

import json
import os
import re
import sys
import argparse
from datetime import datetime, timezone, timedelta
from pathlib import Path
import urllib.request
import subprocess

# ============================================================
# 配置
# ============================================================

# 北京时间 (UTC+8)
TZ = timezone(timedelta(hours=8))

# 7 个每日更新时间点
TIME_SLOTS = ["01:00", "08:20", "12:30", "15:30", "19:30", "20:30", "21:00"]

# API 地址
PRICE_API_URL = (
    "https://raw.githubusercontent.com/caiweilv/DeltaForcePrice/main/price.json"
)

# 项目根目录（脚本所在目录）
PROJECT_ROOT = Path(__file__).resolve().parent

MAPPING_PATH = PROJECT_ROOT / "data" / "mapping.json"
APP_JS_PATH = PROJECT_ROOT / "js" / "app.js"


# ============================================================
# 工具函数
# ============================================================

def get_current_slot_index(now: datetime) -> int:
    """根据当前北京时间判断所属时间点索引 (0-6)。
    
    规则：找到当前时间已过的最近一个时间点。
    例如 16:50 → 15:30 已过 → 返回索引 3。
    """
    for i in range(len(TIME_SLOTS) - 1, -1, -1):
        h, m = map(int, TIME_SLOTS[i].split(":"))
        if now.hour > h or (now.hour == h and now.minute >= m):
            return i
    return 0  # 还没到 01:00，属于前一天最后一个点


def fetch_price_json(url: str) -> dict:
    """从 GitHub 获取 price.json"""
    req = urllib.request.Request(url, headers={"User-Agent": "DeltaAmmoTracker/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def load_mapping(path: Path) -> dict:
    """加载子弹名称映射表"""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_app_js(path: Path) -> str:
    """读取 js/app.js 原始文本"""
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def parse_price_data_from_js(js_content: str) -> dict:
    """从 app.js 中解析 PRICE_DATA 对象为 Python dict。
    
    使用简单的正则 + JSON 容错解析。PRICE_DATA 是一个以日期为 key、
    子弹型号为二级 key、7 元素 list 为 value 的嵌套结构。
    """
    # 匹配 const PRICE_DATA = { ... };
    match = re.search(
        r"const PRICE_DATA\s*=\s*(\{.*?\n\});", js_content, re.DOTALL
    )
    if not match:
        raise ValueError("无法在 app.js 中找到 PRICE_DATA 定义")

    raw = match.group(1)

    # N = [null,null,null,null,null,null,null];  → 替换为实际数组
    raw = re.sub(r"\bN\b", "[null,null,null,null,null,null,null]", raw)

    # 将 JS 对象转为 JSON：给 key 加双引号（简单场景足够）
    # 处理单引号 key
    raw = re.sub(r"'([^']+)'", r'"\1"', raw)
    # 处理无引号 key（如 9x19mm PSO）
    raw = re.sub(r'([{,]\s*)([a-zA-Z0-9.\-+ 一-龥()/]+)(\s*:)', r'\1"\2"\3', raw)
    # 移除尾随逗号（JSON 不允许）
    raw = re.sub(r",(\s*[}\]])", r"\1", raw)

    return json.loads(raw)


def serialize_price_data_to_js(price_data: dict, indent: int = 2) -> str:
    """将 Python dict 序列化为 JS PRICE_DATA 对象字符串。
    
    保持与原始 app.js 一致的格式：日期 key 不加引号，
    N 常量引用（全 null 数组用 N），价格用紧凑格式。
    """
    NULL_ARR = "[null,null,null,null,null,null,null]"
    N_REF = "N"
    
    lines = ["const PRICE_DATA = {"]
    date_keys = sorted(price_data.keys())
    
    for di, date in enumerate(date_keys):
        day = price_data[date]
        lines.append(f"  {json.dumps(date, ensure_ascii=False)}: {{")
        
        caliber_keys = list(day.keys())
        for ci, caliber in enumerate(caliber_keys):
            arr = day[caliber]
            comma = "," if ci < len(caliber_keys) - 1 else ""
            
            if arr is None or all(v is None for v in (arr if arr else [])):
                lines.append(f"    {json.dumps(caliber, ensure_ascii=False)}: {N_REF}{comma}")
            else:
                vals = [str(v) if v is not None else "null" for v in arr]
                lines.append(f"    {json.dumps(caliber, ensure_ascii=False)}: [{', '.join(vals)}]{comma}")
        
        comma = "," if di < len(date_keys) - 1 else ""
        lines.append(f"  }}{comma}")
    
    lines.append("};")
    return "\n".join(lines)


def extract_bullet_prices(api_data: dict, mapping: dict) -> dict:
    """从 API 返回数据中提取匹配的子弹价格。
    
    返回：{ website_caliber: price_int, ... }
    
    注意：当多个 API 子弹映射到同一网站子弹时（如 AP6.3 和 PBP），
    取最大值（代表更高级子弹价格）。
    """
    # API 数据结构：列表，每个元素有 name 和 price 字段
    if isinstance(api_data, list):
        items = api_data
    elif isinstance(api_data, dict):
        # 尝试 data / result 等常见字段
        items = api_data.get("data") or api_data.get("result") or []
    else:
        items = []

    result = {}
    for item in items:
        name = item.get("name", "")
        price = item.get("price")
        if name and price is not None:
            website_caliber = mapping.get(name)
            if website_caliber:
                # 取最大值（处理多对一映射）
                if website_caliber not in result or price > result[website_caliber]:
                    result[website_caliber] = int(price)

    return result


def update_app_js(
    js_content: str, date_str: str, slot_index: int, prices: dict
) -> str:
    """更新 app.js 中指定日期和时间点的价格数据。
    
    直接在原始文本上进行字符串替换，保持原有格式不变。
    """
    # 构建当前日期的 PRICE_DATA 中对应子弹的价格行
    # 找到日期块
    date_pattern = re.escape(f'"{date_str}": {{')
    date_match = re.search(date_pattern, js_content)
    if not date_match:
        raise ValueError(f"在 app.js 中找不到日期 {date_str}")

    updated = js_content
    for caliber, price in prices.items():
        # 找到该 caliber 在当前日期块中的行
        # 模式：键在日期块中，格式如 "caliber": N, 或 "caliber": [...]
        caliber_escaped = re.escape(json.dumps(caliber, ensure_ascii=False))
        
        # 在日期块之后的有限范围内查找
        date_start = date_match.start()
        # 找到对应的 key 行
        key_pattern = re.compile(
            rf'({caliber_escaped}\s*:\s*)(\[[^\]]*\])',
            re.DOTALL,
        )
        key_match = key_pattern.search(updated, date_start)
        if not key_match:
            print(f"  警告：在 PRICE_DATA 中找不到子弹 \"{caliber}\"，跳过")
            continue

        # 解析现有数组
        arr_str = key_match.group(2)
        # 移除方括号并解析
        inner = arr_str.strip()[1:-1].strip()
        if inner == "N" or inner == "":
            values = [None] * 7
        else:
            parts = [p.strip() for p in inner.split(",")]
            values = []
            for p in parts:
                if p == "null" or p == "None":
                    values.append(None)
                else:
                    try:
                        values.append(int(p))
                    except ValueError:
                        values.append(None)
            # 补齐到 7 个
            while len(values) < 7:
                values.append(None)

        # 更新指定时间点
        values[slot_index] = price

        # 生成新数组字符串
        new_vals = [str(v) if v is not None else "null" for v in values]
        new_arr = "[" + ", ".join(new_vals) + "]"

        # 替换
        updated = (
            updated[: key_match.start(2)] + new_arr + updated[key_match.end(2) :]
        )

    return updated


def git_commit_and_push(project_root: Path, date_str: str, slot_label: str) -> bool:
    """提交并推送到 GitHub"""
    os.chdir(str(project_root))

    # 配置 git
    subprocess.run(["git", "config", "user.name", "Ammo Price Bot"], check=False)
    subprocess.run(["git", "config", "user.email", "bot@delta-ammo.local"], check=False)

    # 添加更改
    subprocess.run(["git", "add", "js/app.js"], check=True)

    # 检查是否有更改
    result = subprocess.run(
        ["git", "diff", "--cached", "--quiet"], check=False
    )
    if result.returncode == 0:
        print("  没有变更，跳过提交。")
        return True

    # 提交
    commit_msg = f"update: {date_str} prices at {slot_label}"
    subprocess.run(["git", "commit", "-m", commit_msg], check=True)

    # 推送
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        print("  警告：未设置 GITHUB_TOKEN 环境变量，跳过推送。")
        print("  请手动推送：git push")
        return False

    # 获取 remote URL 并注入 token
    remote_result = subprocess.run(
        ["git", "remote", "get-url", "origin"],
        capture_output=True, text=True, check=True
    )
    remote_url = remote_result.stdout.strip()

    if remote_url.startswith("https://"):
        # 注入 token
        auth_url = remote_url.replace(
            "https://", f"https://x-access-token:{token}@"
        )
        subprocess.run(
            ["git", "push", auth_url], check=True, shell=True
        )
    else:
        subprocess.run(["git", "push"], check=True)

    print(f"  已推送到 GitHub: {commit_msg}")
    return True


# ============================================================
# 主流程
# ============================================================

def main():
    parser = argparse.ArgumentParser(description="弹药价格自动同步脚本")
    parser.add_argument(
        "--slot", type=int, choices=range(7), default=None,
        help="手动指定时间点索引 (0-6)"
    )
    parser.add_argument(
        "--dry-run", action="store_true",
        help="仅打印更新内容，不写入文件和推送"
    )
    args = parser.parse_args()

    # 确定当前时间点
    now = datetime.now(TZ)
    date_str = now.strftime("%Y-%m-%d")
    
    if args.slot is not None:
        slot_index = args.slot
    else:
        slot_index = get_current_slot_index(now)
    
    slot_label = TIME_SLOTS[slot_index]

    print(f"当前时间: {now.strftime('%Y-%m-%d %H:%M:%S')} (北京时间)")
    print(f"匹配时间点: {slot_label} (索引 {slot_index})")
    print(f"目标日期: {date_str}")
    print()

    # 1. 加载映射表
    print("[1/5] 加载子弹名称映射表...")
    mapping = load_mapping(MAPPING_PATH)
    print(f"  已加载 {len(mapping)} 条映射")

    # 2. 获取 API 价格
    print("[2/5] 从 API 获取实时价格...")
    try:
        api_data = fetch_price_json(PRICE_API_URL)
    except Exception as e:
        print(f"  错误：无法获取 API 数据 - {e}")
        sys.exit(1)

    prices = extract_bullet_prices(api_data, mapping)
    print(f"  匹配到 {len(prices)} 款子弹价格")

    if args.dry_run:
        print("\n  [DRY RUN] 将要更新的价格:")
        for caliber, price in sorted(prices.items()):
            print(f"    {caliber}: {price}")
        print("\n  未实际写入文件。")
        return

    # 3. 读取 app.js
    print("[3/5] 读取 js/app.js...")
    js_content = load_app_js(APP_JS_PATH)

    # 4. 更新价格
    print("[4/5] 更新 PRICE_DATA...")
    try:
        new_js = update_app_js(js_content, date_str, slot_index, prices)
    except Exception as e:
        print(f"  错误：更新失败 - {e}")
        sys.exit(1)

    # 写入文件
    with open(APP_JS_PATH, "w", encoding="utf-8") as f:
        f.write(new_js)
    print(f"  已写入 {APP_JS_PATH}")

    # 5. 提交并推送
    print("[5/5] 提交并推送到 GitHub...")
    success = git_commit_and_push(PROJECT_ROOT, date_str, slot_label)
    
    if success:
        print("\n同步完成。")
    else:
        print("\n价格已更新，但推送未完成（请检查 GITHUB_TOKEN）。")


if __name__ == "__main__":
    main()
