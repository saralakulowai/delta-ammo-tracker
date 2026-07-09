# G.T.I. 弹药价格追踪 — Windows 定时任务配置脚本
# 以管理员身份运行此脚本，为 7 个每日时间点创建计划任务
#
# 用法（以管理员身份运行 PowerShell）：
#   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
#   .\schedule_tasks.ps1

param(
    [switch]$Remove,          # 移除所有已创建的任务
    [switch]$List             # 列出当前任务状态
)

$ErrorActionPreference = "Stop"

# ============================================================
# 配置
# ============================================================

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PythonExe  = "python"   # 如果在虚拟环境中，请改为完整路径
$ScriptPath = Join-Path $ProjectDir "sync_prices.py"
$TaskPrefix = "DeltaAmmo_PriceSync"

# 7 个更新时间点 (北京时间) → slot index
$TimeSlots = @(
    @{Time="01:00"; Index=0; Label="凌晨"},
    @{Time="08:20"; Index=1; Label="早晨"},
    @{Time="12:30"; Index=2; Label="中午"},
    @{Time="15:30"; Index=3; Label="下午"},
    @{Time="19:30"; Index=4; Label="傍晚"},
    @{Time="20:30"; Index=5; Label="晚间"},
    @{Time="21:00"; Index=6; Label="夜间"}
)

# ============================================================
# 功能函数
# ============================================================

function Get-TaskName {
    param([int]$Index, [string]$TimeLabel)
    return "${TaskPrefix}_${Index}_${TimeLabel}"
}

function Create-ScheduledTask {
    param([hashtable]$Slot)

    $timeStr = $Slot.Time
    $h, $m = $timeStr.Split(":") | ForEach-Object { [int]$_ }
    $taskName = Get-TaskName -Index $Slot.Index -TimeLabel $Slot.Label
    
    Write-Host "创建任务: $taskName (每天 $timeStr)" -ForegroundColor Green

    # 构建命令
    $action = New-ScheduledTaskAction `
        -Execute $PythonExe `
        -Argument "`"$ScriptPath`" --slot $($Slot.Index)" `
        -WorkingDirectory $ProjectDir

    # 触发器：每天指定时间
    $trigger = New-ScheduledTaskTrigger `
        -Daily `
        -At "$($h.ToString('00')):$($m.ToString('00'))"

    # 设置：允许按需运行、失败重试 3 次
    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -StartWhenAvailable `
        -RestartCount 3 `
        -RestartInterval (New-TimeSpan -Minutes 5) `
        -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

    # 当前用户运行
    $principal = New-ScheduledTaskPrincipal `
        -UserId "$env:USERDOMAIN\$env:USERNAME" `
        -LogonType Interactive `
        -RunLevel Limited

    try {
        Register-ScheduledTask `
            -TaskName $taskName `
            -Action $action `
            -Trigger $trigger `
            -Settings $settings `
            -Principal $principal `
            -Description "三角洲行动弹药价格自动同步 — $($Slot.Label) $timeStr 时段" `
            -Force | Out-Null
        
        Write-Host "  ✓ 已创建" -ForegroundColor Green
    }
    catch {
        Write-Host "  ✗ 创建失败: $_" -ForegroundColor Red
    }
}

function Remove-AllTasks {
    Write-Host "移除所有 DeltaAmmo 定时任务..."
    $tasks = Get-ScheduledTask -TaskName "${TaskPrefix}_*" -ErrorAction SilentlyContinue
    if ($tasks) {
        $tasks | Unregister-ScheduledTask -Confirm:$false
        Write-Host "  已移除 $($tasks.Count) 个任务" -ForegroundColor Yellow
    }
    else {
        Write-Host "  没有找到相关任务" -ForegroundColor Yellow
    }
}

function List-Tasks {
    Write-Host "当前 DeltaAmmo 定时任务状态:`n"
    $tasks = Get-ScheduledTask -TaskName "${TaskPrefix}_*" -ErrorAction SilentlyContinue
    if ($tasks) {
        foreach ($t in $tasks) {
            $info = Get-ScheduledTaskInfo -TaskName $t.TaskName -ErrorAction SilentlyContinue
            $status = if ($t.State -eq "Ready") { "就绪" } else { $t.State }
            $lastRun = if ($info.LastRunTime) { $info.LastRunTime.ToString("yyyy-MM-dd HH:mm") } else { "从未" }
            Write-Host "  $($t.TaskName)"
            Write-Host "    状态: $status | 上次运行: $lastRun"
        }
    }
    else {
        Write-Host "  (无)"
    }
}

# ============================================================
# 主逻辑
# ============================================================

# 检查管理员权限
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "错误：需要以管理员身份运行此脚本。" -ForegroundColor Red
    Write-Host "请右键 PowerShell → 以管理员身份运行，然后重新执行。"
    exit 1
}

if ($Remove) {
    Remove-AllTasks
    exit 0
}

if ($List) {
    List-Tasks
    exit 0
}

# 默认：创建/更新所有任务
Write-Host "========================================"
Write-Host "  G.T.I. 弹药价格同步 — 定时任务配置"
Write-Host "========================================"
Write-Host ""
Write-Host "项目目录: $ProjectDir"
Write-Host "脚本路径: $ScriptPath"
Write-Host "Python:    $PythonExe"
Write-Host ""

# 先移除旧任务再重新创建
Remove-AllTasks
Write-Host ""

foreach ($slot in $TimeSlots) {
    Create-ScheduledTask -Slot $slot
}

Write-Host ""
Write-Host "全部 7 个定时任务已配置完成！" -ForegroundColor Green
Write-Host ""
Write-Host "时间表:" -ForegroundColor Cyan
Write-Host "  01:00 - 凌晨价格更新"
Write-Host "  08:20 - 早晨价格更新"
Write-Host "  12:30 - 中午价格更新"
Write-Host "  15:30 - 下午价格更新"
Write-Host "  19:30 - 傍晚价格更新"
Write-Host "  20:30 - 晚间价格更新"
Write-Host "  21:00 - 夜间价格更新"
Write-Host ""
Write-Host "手动测试运行: python sync_prices.py --slot 3" -ForegroundColor DarkGray
Write-Host "查看任务列表: PowerShell → Get-ScheduledTask -TaskName 'DeltaAmmo_*'"
