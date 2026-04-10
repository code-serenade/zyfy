param(
  [string]$BaseUrl = "http://localhost:43127",
  [string]$RootDir = "D:\github\atlas\zyfy"
)

$ErrorActionPreference = "Stop"

$urls = @(
  "$BaseUrl/login",
  "$BaseUrl/huanzhe/index",
  "$BaseUrl/huanzhe/doctors-list",
  "$BaseUrl/huanzhe/consultation-apply",
  "$BaseUrl/huanzhe/patient-chat",
  "$BaseUrl/huanzhe/view-prescription",
  "$BaseUrl/huanzhe/medication-delivery",
  "$BaseUrl/huanzhe/customer-service",
  "$BaseUrl/yisheng/index",
  "$BaseUrl/yisheng/patient-requests",
  "$BaseUrl/yisheng/patient-info",
  "$BaseUrl/yisheng/video-consultation",
  "$BaseUrl/yisheng/tongue-diagnosis",
  "$BaseUrl/yisheng/pulse-diagnosis",
  "$BaseUrl/yisheng/well-points",
  "$BaseUrl/yisheng/diagnosis",
  "$BaseUrl/yisheng/prescription",
  "$BaseUrl/yisheng/follow-up",
  "$BaseUrl/guanli/index",
  "$BaseUrl/guanli/admin-doctors",
  "$BaseUrl/guanli/admin-patients",
  "$BaseUrl/guanli/admin-records",
  "$BaseUrl/guanli/admin-clinics",
  "$BaseUrl/guanli/admin-subscriptions",
  "$BaseUrl/guanli/admin-batch-import",
  "$BaseUrl/guanli/admin-pharmacy-orders",
  "$BaseUrl/guanli/admin-drugstore-orders",
  "$BaseUrl/chuancheng/index",
  "$BaseUrl/chuancheng/pages/course/premium",
  "$BaseUrl/chuancheng/pages/course/resource",
  "$BaseUrl/chuancheng/pages/course/mooc",
  "$BaseUrl/chuancheng/pages/course/article-guizhi",
  "$BaseUrl/chuancheng/pages/course/video-linzheng",
  "$BaseUrl/chuancheng/pages/course/detail-shezhen",
  "$BaseUrl/chuancheng/pages/user/center",
  "$BaseUrl/chuancheng/pages/user/certificates",
  "$BaseUrl/chuancheng/pages/user/class",
  "$BaseUrl/chuancheng/pages/user/practice",
  "$BaseUrl/chuancheng/pages/user/errors",
  "$BaseUrl/chuancheng/pages/user/todo"
)

$conn = Get-NetTCPConnection -LocalPort 43127 -State Listen -ErrorAction SilentlyContinue
if ($conn) {
  $conn | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
    Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Seconds 1
}

$preview = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "pnpm -C frontend/apps/web preview --host 127.0.0.1 --port 43127 --strictPort" -WorkingDirectory $RootDir -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 6

$results = @()
foreach ($u in $urls) {
  try {
    $resp = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 8
    $ok = $resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400
    $results += [pscustomobject]@{ Url = $u; Status = $resp.StatusCode; Pass = $ok; Note = "" }
  }
  catch {
    $results += [pscustomobject]@{ Url = $u; Status = "ERR"; Pass = $false; Note = $_.Exception.Message }
  }
}

$ts = Get-Date -Format "yyyyMMdd_HHmmss"
$out = Join-Path $RootDir "development_docs/frontend/acceptance_results/http_route_smoke_$ts.md"
$passCount = ($results | Where-Object { $_.Pass }).Count
$failCount = ($results | Where-Object { -not $_.Pass }).Count

$lines = @()
$lines += "# HTTP Route Smoke"
$lines += ""
$lines += "- Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
$lines += "- Base: $BaseUrl"
$lines += "- Total: $($results.Count)"
$lines += "- Pass: $passCount"
$lines += "- Fail: $failCount"
$lines += "- Result: $(if ($failCount -eq 0) { 'PASS' } else { 'FAIL' })"
$lines += ""
$lines += "## Details"
foreach ($r in $results) {
  if ($r.Pass) {
    $lines += "- [x] $($r.Url) | $($r.Status)"
  }
  else {
    $lines += "- [ ] $($r.Url) | $($r.Status) | $($r.Note)"
  }
}
Set-Content -Path $out -Value ($lines -join "`r`n") -Encoding UTF8

if ($preview -and -not $preview.HasExited) {
  Stop-Process -Id $preview.Id -Force -ErrorAction SilentlyContinue
}

Write-Output "report=$out"
Write-Output "pass=$passCount fail=$failCount"
