@echo off
setlocal
title Nexus
cd /d "%~dp0" || goto erro
set "PATH=%APPDATA%\npm;%USERPROFILE%\.local\bin;%PATH%"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" >nul 2>&1
if errorlevel 1 (
 echo Instalando Node.js LTS...
 winget install --id OpenJS.NodeJS.LTS --exact --source winget
 set "PATH=%ProgramFiles%\nodejs;%PATH%"
)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" || goto node
where npm.cmd >nul || goto node
if not exist ".instalado" (
 echo Instalando dependencias do Nexus...
 call npm.cmd ci --no-audit --no-fund || goto erro
 echo ok > .instalado
)
set "NEXUS_PROVIDER=gemini"
if /i "%~1"=="trocar" goto chave
if defined GEMINI_API_KEY goto pronto
if exist "%LOCALAPPDATA%\Nexus-IA\gemini.key" goto pronto
:chave
echo Crie uma chave em https://aistudio.google.com/apikey e copie apenas a chave.
echo Cole aqui com Ctrl+V ou botao direito. A chave ficara oculta.
start "" "https://aistudio.google.com/apikey"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $dir=Join-Path $env:LOCALAPPDATA 'Nexus-IA'; [void][IO.Directory]::CreateDirectory($dir); $key=Read-Host 'Chave Gemini' -AsSecureString; if ($key.Length -lt 20) {throw 'Chave curta demais'}; $key | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $dir 'gemini.key') -Encoding ASCII"
if errorlevel 1 goto erro
:pronto
set "NEXUS_ALLOW_WRITES=0"
echo Abra no Edge ou Chrome o endereco Local exibido pelo Vite.
echo Clique em INICIAR, permita o microfone e diga Nexus.
echo Mantenha esta janela aberta. Para parar, pressione Ctrl+C.
call npm.cmd start
pause
exit /b
:node
echo Instale Node.js LTS em https://nodejs.org/ e abra novamente.
pause
exit /b 1
:erro
echo Falha. Confira a mensagem acima e se extraiu todo o ZIP antes de executar.
pause
exit /b 1
