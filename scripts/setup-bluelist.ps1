# One-time setup for Blue List on bluelist.io. Safe to run again: it only does what is still missing.
#   .\scripts\setup-bluelist.ps1             GitHub + Cloudflare sign-in, API token, GitHub secrets, DNS and redirects, first deploy
#   .\scripts\setup-bluelist.ps1 -Force      replace the GitHub secrets even if they exist (after rotating the token)
#   .\scripts\setup-bluelist.ps1 -Runner     also install a self-hosted GitHub Actions runner (private repositories only)
#   .\scripts\setup-bluelist.ps1 -Runner -Uninstall   remove that runner
# Secrets are typed here (hidden), never put in the repo or in chat. Needs Windows PowerShell 5.1, Node and the GitHub CLI.
param([switch]$Force, [switch]$Runner, [switch]$Uninstall)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$main = "bluelist.io"
$redirectDomains = @("bluelist.cloud", "bluelist.dev", "bluelist.work")
$allZones = @($main) + $redirectDomains
$runnerTool = Join-Path $repoRoot "..\github-self-hosted-runner-tools\setup-runner.ps1"

function Step([string]$text) { Write-Host ""; Write-Host "== $text" -ForegroundColor Cyan }
function Ok([string]$text) { Write-Host "   ok  $text" -ForegroundColor Green }
function Warn([string]$text) { Write-Host "   !!  $text" -ForegroundColor Yellow }
function Stop-Setup([string]$text) { Write-Host ""; Write-Host $text -ForegroundColor Red; exit 1 }

function Ask-YesNo([string]$question, [bool]$default = $true) {
    $hint = if ($default) { "Y/n" } else { "y/N" }
    while ($true) {
        $answer = (Read-Host "$question [$hint]").Trim().ToLower()
        if ($answer -eq "") { return $default }
        if ($answer -in @("y", "yes", "o", "oui")) { return $true }
        if ($answer -in @("n", "no", "non")) { return $false }
        Write-Host "   Please answer y or n."
    }
}

# Runs a command and returns its output as text (not shown) and exit code.
function Capture([string]$file, [string[]]$arguments) {
    $ErrorActionPreference = "Continue"
    $text = & $file @arguments 2>&1 | Out-String
    return @{ Code = [int]$LASTEXITCODE; Text = $text }
}

# Sends a secret to gh on stdin as exact bytes: no trailing newline, no byte-order mark.
function Set-GitHubSecret([string]$name, [string]$value, [string]$repo) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = (Get-Command gh).Source
    $psi.Arguments = "secret set $name --repo $repo"
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $process = [System.Diagnostics.Process]::Start($psi)
    $bytes = [Text.Encoding]::UTF8.GetBytes($value)
    $process.StandardInput.BaseStream.Write($bytes, 0, $bytes.Length)
    $process.StandardInput.Close()
    $process.WaitForExit()
    $problem = $process.StandardError.ReadToEnd()
    if ($process.ExitCode -ne 0) { throw "gh could not save $name. $problem" }
}

function Read-SecretText([string]$prompt) {
    $secure = Read-Host $prompt -AsSecureString
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer).Trim() }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}

# Cloudflare API call; returns the parsed response, or $null (with a warning) when Cloudflare refuses.
function Invoke-Cf([string]$method, [string]$path, $body = $null, [switch]$quiet) {
    $req = @{ Uri = "https://api.cloudflare.com/client/v4$path"; Method = $method; Headers = @{ Authorization = "Bearer $script:token" }; ContentType = "application/json" }
    if ($null -ne $body) { $req.Body = ($body | ConvertTo-Json -Depth 10 -Compress) }
    try { return Invoke-RestMethod @req }
    catch {
        $detail = $_.Exception.Message
        $script:cfStatus = 0
        try { $script:cfStatus = [int]$_.Exception.Response.StatusCode } catch { }
        try { $detail = (New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())).ReadToEnd() } catch { }
        $script:cfError = "HTTP $($script:cfStatus) $detail"
        if (-not $quiet) { Warn "Cloudflare refused $method $path : $($script:cfError)" }
        return $null
    }
}

Set-Location $repoRoot

# ---- 1. Tools --------------------------------------------------------------------------------
Step "Checking tools"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Stop-Setup "Node is not installed. Install it from https://nodejs.org and run this again." }
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Stop-Setup "The GitHub CLI is missing. Run: winget install GitHub.cli   then open a new PowerShell window and run this again." }
Ok "node and gh are available"

# ---- 2. GitHub login -------------------------------------------------------------------------
Step "Signing in to GitHub"
if ((Capture "gh" @("auth", "status")).Code -ne 0) {
    Write-Host "   A browser window opens. Approve it, then come back here."
    & gh auth login --hostname github.com --web --git-protocol https --scopes "repo,workflow"
    if ($LASTEXITCODE -ne 0) { Stop-Setup "GitHub sign-in did not finish. Run this again." }
} else { Ok "already signed in to GitHub" }
# gh resolves renamed repositories, so this keeps working after the GitHub rename.
$info = Capture "gh" @("repo", "view", "--json", "nameWithOwner,visibility,viewerPermission")
if ($info.Code -ne 0) { Stop-Setup "Could not read the GitHub repository: $($info.Text.Trim())" }
$meta = $info.Text | ConvertFrom-Json
$repo = $meta.nameWithOwner; $visibility = $meta.visibility; $permission = $meta.viewerPermission
if ($permission -notin @("ADMIN", "MAINTAIN")) { Stop-Setup "This GitHub account cannot manage secrets on $repo (permission: $permission). Sign in as the repository owner: gh auth logout, then run this again." }
Ok "can manage $repo ($visibility)"

# Runner only: install or remove, then stop.
if ($Runner) {
    Step "Self-hosted GitHub Actions runner"
    if ($visibility -ne "PRIVATE") { Stop-Setup "$repo is $visibility. A self-hosted runner on a public repository would let a pull request run code on this PC, so this script refuses. Keep the GitHub-hosted runner, or make the repository private first." }
    if (-not (Test-Path $runnerTool)) { Stop-Setup "Missing $runnerTool. Clone github-self-hosted-runner-tools next to this repository." }
    $extra = @(); if ($Uninstall) { $extra += "-Uninstall" }
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $runnerTool -Repo $repo @extra
    if ($LASTEXITCODE -ne 0) { Stop-Setup "The runner script reported a problem. Read its output above." }
    $value = if ($Uninstall) { "" } else { '["self-hosted","windows"]' }
    if ($Uninstall) { [void](Capture "gh" @("variable", "delete", "DEPLOY_RUNNER", "--repo", $repo)); Ok "deploys use GitHub-hosted runners again" }
    else { [void](Capture "gh" @("variable", "set", "DEPLOY_RUNNER", "--body", $value, "--repo", $repo)); Ok "deploys now use the self-hosted runner (variable DEPLOY_RUNNER)" }
    exit 0
}

# ---- 3. Cloudflare login (wrangler) ----------------------------------------------------------
Step "Signing in to Cloudflare"
$who = Capture "npx" @("--yes", "wrangler@4", "whoami")
if ($who.Text -notmatch "logged in") {
    Write-Host "   A browser window opens. Choose the Cloudflare account that will own the bluelist domains."
    & npx --yes wrangler@4 login
    if ($LASTEXITCODE -ne 0) { Stop-Setup "Cloudflare sign-in did not finish. Run this again." }
    $who = Capture "npx" @("--yes", "wrangler@4", "whoami")
}
$accounts = @([regex]::Matches($who.Text, "(?m)^[^\r\n]*?\b([0-9a-f]{32})\b") | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
if ($accounts.Count -eq 0) { Stop-Setup "Wrangler is not signed in to a readable account. Run: npx wrangler@4 login" }
$accountId = $accounts[0]
if ($accounts.Count -gt 1) {
    Write-Host "   More than one Cloudflare account was found:"
    for ($i = 0; $i -lt $accounts.Count; $i++) { Write-Host ("   {0}) {1}" -f ($i + 1), $accounts[$i]) }
    while ($true) {
        $choice = (Read-Host "   Number of the account that owns the bluelist domains").Trim()
        if ($choice -match "^\d+$" -and [int]$choice -ge 1 -and [int]$choice -le $accounts.Count) { $accountId = $accounts[[int]$choice - 1]; break }
        Write-Host "   Type a number from the list."
    }
}
Ok "Cloudflare account $accountId"

# ---- 4. API token ----------------------------------------------------------------------------
Step "Cloudflare API token (deploys, DNS and redirects)"
$existing = @((Capture "gh" @("secret", "list", "--repo", $repo, "--json", "name", "--jq", ".[].name")).Text -split "\r?\n" | Where-Object { $_ })
$haveToken = $existing -contains "CLOUDFLARE_API_TOKEN"
if ($Force -or -not $haveToken) {
    Write-Host "   Cloudflare cannot create a token for you from here, so:"
    Write-Host "   1. The token page opens with most permissions filled in. If it is empty, choose Create Token > Create Custom Token."
    Write-Host "   2. Permissions needed: Account / Workers Scripts / Edit; Account / Account Settings / Read;"
    Write-Host "      Zone / Zone / Read; Zone / DNS / Edit; Zone / Workers Routes / Edit; Zone / Single Redirect / Edit."
    Write-Host "      Zone Resources: Include / All zones from the account. Add Single Redirect by hand if it is missing."
    Write-Host "   3. Create it and copy the token. It is shown only once."
    $template = '[{"key":"workers_scripts","type":"edit"},{"key":"account_settings","type":"read"},{"key":"zone","type":"read"},{"key":"dns","type":"edit"},{"key":"workers_routes","type":"edit"}]'
    Start-Process ("https://dash.cloudflare.com/profile/api-tokens?name=bluelist-deploy&accountId=" + $accountId + "&zoneId=all&permissionGroupKeys=" + [uri]::EscapeDataString($template))
    $script:token = $null
    while (-not $script:token) {
        $candidate = Read-SecretText "   Paste the token here (typing is hidden, press Enter)"
        if ($candidate.Length -lt 30 -or $candidate -match "\s") { Write-Host "   That does not look like a token. Try again."; continue }
        try {
            $check = Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/user/tokens/verify" -Headers @{ Authorization = "Bearer $candidate" } -Method Get
            if ($check.result.status -ne "active") { Write-Host "   Cloudflare says this token is $($check.result.status). Try another."; continue }
        } catch { Write-Host "   Cloudflare rejected this token. Copy it again from the token page."; continue }
        $script:token = $candidate
    }
    Set-GitHubSecret "CLOUDFLARE_API_TOKEN" $script:token $repo
    Set-GitHubSecret "CLOUDFLARE_ACCOUNT_ID" $accountId $repo
    Ok "saved CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID as GitHub secrets"
} else {
    Ok "GitHub secrets already set"
    # The DNS and redirect steps need the token now; GitHub cannot give it back, so ask once more for this run only.
    $script:token = $null
    if (Ask-YesNo "   Configure DNS and redirects now? (needs the token pasted again for this run only)" $true) {
        while (-not $script:token) {
            $candidate = Read-SecretText "   Paste the Cloudflare token (hidden)"
            try {
                $check = Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/user/tokens/verify" -Headers @{ Authorization = "Bearer $candidate" } -Method Get
                if ($check.result.status -eq "active") { $script:token = $candidate } else { Write-Host "   Token is not active. Try another." }
            } catch { Write-Host "   Cloudflare rejected this token. Try again." }
        }
    }
}

# ---- 5. Zones, DNS and redirects -------------------------------------------------------------
if ($script:token) {
    Step "Domains on Cloudflare"
    $zoneIds = @{}
    $pending = @()
    foreach ($domain in $allZones) {
        $found = Invoke-Cf "GET" "/zones?name=$domain&account.id=$accountId"
        $zone = if ($found -and $found.result) { @($found.result)[0] } else { $null }
        if (-not $zone) {
            Warn "$domain is not on this Cloudflare account yet."
            if (Ask-YesNo "   Add $domain to Cloudflare now?" $true) {
                $created = Invoke-Cf "POST" "/zones" @{ name = $domain; account = @{ id = $accountId }; type = "full" }
                if ($created -and $created.result) { $zone = $created.result }
            }
        }
        if (-not $zone) { $pending += $domain; continue }
        $zoneIds[$domain] = $zone.id
        if ($zone.status -eq "active") { Ok "$domain is active" }
        else { Warn "$domain is $($zone.status). At the registrar, set its nameservers to: $($zone.name_servers -join ', ')"; $pending += $domain }
    }

    Step "DNS placeholders and redirects to $main"
    # Redirect rules only run on proxied records, so each name that redirects gets a proxied placeholder.
    $targets = @(
        @{ Domain = "bluelist.io"; Names = @("www"); Expression = '(http.host eq "www.bluelist.io")' }
    ) + @($redirectDomains | ForEach-Object { @{ Domain = $_; Names = @("@", "www"); Expression = "true" } })
    $redirectFailed = @()
    $skipRedirects = $false
    foreach ($t in $targets) {
        $id = $zoneIds[$t.Domain]
        if (-not $id) { Warn "skipping $($t.Domain): not on Cloudflare yet. Run this script again once it is."; continue }
        foreach ($n in $t.Names) {
            $full = if ($n -eq "@") { $t.Domain } else { "$n.$($t.Domain)" }
            $have = Invoke-Cf "GET" "/zones/$id/dns_records?name=$full"
            if ($have -and @($have.result).Count -eq 0) {
                [void](Invoke-Cf "POST" "/zones/$id/dns_records" @{ type = "AAAA"; name = $full; content = "100::"; proxied = $true; comment = "Placeholder so Cloudflare can redirect to $main" })
                Ok "DNS $full (proxied placeholder)"
            } elseif ($have) { Ok "DNS $full already exists" }
        }
        $rule = @{
            description = "Redirect to https://$main"
            enabled = $true
            expression = $t.Expression
            action = "redirect"
            action_parameters = @{ from_value = @{ status_code = 301; preserve_query_string = $true; target_url = @{ expression = "concat(`"https://$main`", http.request.uri.path)" } } }
        }
        $put = $null
        for ($attempt = 1; $attempt -le 3 -and -not $put -and -not $skipRedirects; $attempt++) {
            $put = Invoke-Cf "PUT" "/zones/$id/rulesets/phases/http_request_dynamic_redirect/entrypoint" @{ rules = @($rule) } -quiet
            if ($put) { break }
            if ($script:cfStatus -notin @(401, 403)) { Warn "Redirect for $($t.Domain) failed: $($script:cfError)"; break }
            # The token lacks the redirect permission. Editing a token keeps its value, so nothing needs pasting again.
            Warn "The token is missing the redirect permission (attempt $attempt of 3)."
            Write-Host "   The token page opens. Open bluelist-deploy > Edit, add the permission Zone / Single Redirect / Edit"
            Write-Host "   (also called Dynamic Redirect or Zone Rulesets in some dashboards), then Continue to summary > Update token."
            Start-Process "https://dash.cloudflare.com/profile/api-tokens"
            $reply = (Read-Host "   Press Enter once saved, or type skip to continue without redirects").Trim().ToLower()
            if ($reply -eq "skip") { $skipRedirects = $true; break }
            Start-Sleep -Seconds 3
        }
        if ($put) { Ok "$($t.Domain): redirects to https://$main (301)" }
        else { $redirectFailed += $t.Domain; Warn "No redirect saved for $($t.Domain). Run .setup-bluelist.bat again after fixing the token; finished steps are skipped." }
    }
    $script:token = $null
    if ($pending.Count -gt 0) { Warn "Not finished for: $($pending -join ', '). Fix the note above, then run this script again." }
}

# ---- 6. Runner variable ----------------------------------------------------------------------
Step "Where deploys run"
$vars = (Capture "gh" @("variable", "list", "--repo", $repo, "--json", "name", "--jq", ".[].name")).Text
if ($vars -match "DEPLOY_RUNNER") { Ok "DEPLOY_RUNNER is set (self-hosted runner in use)" }
else { Ok "GitHub-hosted runner (default). For a private repository, run: .\scripts\setup-bluelist.ps1 -Runner" }

# ---- 7. First deploy -------------------------------------------------------------------------
Step "First deploy"
if (Ask-YesNo "Deploy the current main to $main now (runs the tests first)?" $true) {
    [void](Capture "gh" @("workflow", "run", "deploy.yml", "--repo", $repo, "--ref", "main"))
    Start-Sleep -Seconds 6
    $run = (Capture "gh" @("run", "list", "--repo", $repo, "--workflow", "deploy.yml", "--limit", "1", "--json", "databaseId", "--jq", ".[0].databaseId")).Text.Trim()
    if ($run -match "^\d+$") { & gh run watch $run --repo $repo --exit-status }
    try {
        $r = Invoke-WebRequest -Uri "https://$main/build-info.json" -UseBasicParsing -TimeoutSec 20
        Ok "https://$main answers ($($r.StatusCode))"
    } catch { Warn "https://$main does not answer yet. DNS can take a few minutes; the nameservers must point to Cloudflare." }
}

Write-Host ""
Write-Host "Every push to main that passes the tests now deploys to https://$main. Watch it at https://github.com/$repo/actions" -ForegroundColor Green
Write-Host ""
Write-Host "Still to do by hand:" -ForegroundColor Yellow
Write-Host "  - Trello Power-Up admin: set the connector URL to https://$main/connector.html"
Write-Host "  - Google OAuth and Microsoft Entra: add https://$main as an origin / redirect (see docs/outlook-entra-setup.md)"
Write-Host "  - Data Worker: set the ALLOWED_ORIGINS secret to include https://$main, then: npm --prefix workers/trello-sheet-sync run deploy"
exit 0
