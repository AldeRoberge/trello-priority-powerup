@echo off
rem Double-click to set up bluelist.io (Cloudflare, GitHub secrets, DNS, redirects, first deploy).
rem Add -Runner to install the self-hosted GitHub Actions runner (private repositories only), -Uninstall to remove it.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-bluelist.ps1" %*
pause
exit /b %ERRORLEVEL%
