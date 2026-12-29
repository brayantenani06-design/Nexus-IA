@echo off
setlocal
title Nexus
cd /d "%~dp0" || goto erro
set "PATH=%APPDATA%\npm;%USERPROFILE%\.local\bin;%PATH%"
where git.exe >nul 2>&1
if errorlevel 1 (
 echo Instalando Git para Windows...
 winget install --id Git.Git --exact --source winget
)
set "PATH=%ProgramFiles%\Git\cmd;%LOCALAPPDATA%\Programs\Git\cmd;%PATH%"
where git.exe >nul 2>&1 || goto git
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" >nul 2>&1
if errorlevel 1 (
 echo Instalando Node.js LTS...
 winget install --id OpenJS.NodeJS.LTS --exact --source winget
 set "PATH=%ProgramFiles%\nodejs;%PATH%"
)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" || goto node
where npm.cmd >nul || goto node
where claude >nul 2>&1
if errorlevel 1 (
 echo Instalando Claude Code...
 call npm.cmd install -g @anthropic-ai/claude-code || goto erro
)
if not exist ".instalado" (
 echo Instalando dependencias do Nexus...
 call npm.cmd ci --no-audit --no-fund || goto erro
 echo ok > .instalado
)
call claude auth status >nul 2>&1
if errorlevel 1 (
 echo Entre na sua conta do Claude pelo navegador.
 call claude auth login || goto erro
)
set "NEXUS_ALLOW_WRITES=0"
echo Abra no Edge ou Chrome o endereco Local exibido pelo Vite.
echo Clique em INITIALISE, permita o microfone e diga Hey Nexus.
echo Mantenha esta janela aberta. Para parar, pressione Ctrl+C.
call npm.cmd start
pause
exit /b
:git
echo Instale Git para Windows em https://git-scm.com/download/win e abra novamente.
pause
exit /b 1
:node
echo Instale Node.js LTS em https://nodejs.org/ e abra novamente.
pause
exit /b 1
:erro
echo Falha. Confira a mensagem acima e se extraiu todo o ZIP antes de executar.
pause
exit /b 1
