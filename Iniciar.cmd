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
choice /C SN /M "Configurar Gemini com pesquisa Google? N para pular"
if errorlevel 2 goto pronto
:chave
echo Crie uma chave em https://aistudio.google.com/apikey e copie apenas a chave.
echo Cole aqui com Ctrl+V ou botao direito. A chave ficara oculta.
start "" "https://aistudio.google.com/apikey"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $dir=Join-Path $env:LOCALAPPDATA 'Nexus-IA'; [void][IO.Directory]::CreateDirectory($dir); $key=Read-Host 'Chave Gemini' -AsSecureString; if ($key.Length -lt 20) {throw 'Chave curta demais'}; $key | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $dir 'gemini.key') -Encoding ASCII"
if errorlevel 1 goto erro
:pronto
if /i "%~1"=="groq" goto groq
if defined GROQ_API_KEY goto local
if exist "%LOCALAPPDATA%\Nexus-IA\groq.key" goto local
if exist ".sem-groq" goto local
choice /C SN /M "Ativar Groq? Em caso de falha, a pergunta e o contexto vao para a Groq"
if errorlevel 2 (
 echo 1 > .sem-groq
 goto local
)
:groq
echo Crie sua chave na Groq e cole no terminal. A chave fica oculta.
start "" "https://console.groq.com/keys"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $dir=Join-Path $env:LOCALAPPDATA 'Nexus-IA'; [void][IO.Directory]::CreateDirectory($dir); $key=Read-Host 'Chave Groq' -AsSecureString; if ($key.Length -lt 20) {throw 'Chave curta demais'}; $key | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $dir 'groq.key') -Encoding ASCII"
if errorlevel 1 echo Chave Groq nao configurada. Execute Iniciar.cmd groq para tentar novamente.
:local
if /i "%~1"=="ollama" goto instalarLocal
if exist ".usar-ollama" goto ativarLocal
if defined NEXUS_OLLAMA goto vozOpcional
if exist ".sem-ollama" goto vozOpcional
choice /C SN /M "Ativar Ollama local? Instala Ollama e baixa gemma3:1b se necessario. Reserve alguns GB"
if errorlevel 2 (
 echo 1 > .sem-ollama
 goto vozOpcional
)
:instalarLocal
set "PATH=%LOCALAPPDATA%\Programs\Ollama;%PATH%"
where ollama.exe >nul 2>&1
if errorlevel 1 (
 winget install --id Ollama.Ollama --exact --source winget
 if errorlevel 1 goto erroLocal
)
ollama.exe list >nul 2>&1
if errorlevel 1 (
 start "" /min ollama.exe serve
 timeout /t 5 /nobreak >nul
)
ollama.exe show gemma3:1b >nul 2>&1
if errorlevel 1 (
 ollama.exe pull gemma3:1b
 if errorlevel 1 goto erroLocal
)
echo 1 > .usar-ollama
goto ativarLocal
:erroLocal
echo Falha ao preparar Ollama. Tente novamente com Iniciar.cmd ollama.
goto vozOpcional
:ativarLocal
set "NEXUS_OLLAMA=1"
set "PATH=%LOCALAPPDATA%\Programs\Ollama;%PATH%"
ollama.exe list >nul 2>&1
if errorlevel 1 start "" /min ollama.exe serve
:vozOpcional
if defined GEMINI_API_KEY goto temIA
if defined GROQ_API_KEY goto temIA
if exist "%LOCALAPPDATA%\Nexus-IA\gemini.key" goto temIA
if exist "%LOCALAPPDATA%\Nexus-IA\groq.key" goto temIA
if "%NEXUS_OLLAMA%"=="1" goto temIA
echo Configure ao menos uma IA. Use Iniciar.cmd groq ou Iniciar.cmd ollama.
pause
exit /b 1
:temIA
if /i "%~1"=="voz" goto voz
if defined ELEVENLABS_API_KEY goto iniciar
if exist "%LOCALAPPDATA%\Nexus-IA\elevenlabs.key" goto iniciar
choice /C SN /M "Configurar voz ElevenLabs agora? Requer chave e pode consumir creditos. N usa a voz do navegador"
if errorlevel 2 goto iniciar
:voz
echo Adicione a voz a sua biblioteca e crie uma chave com acesso a Text to Speech.
start "" "https://elevenlabs.io/voices/9375G6zswFk7v9bKTVQF"
start "" "https://elevenlabs.io/app/settings/api-keys"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $dir=Join-Path $env:LOCALAPPDATA 'Nexus-IA'; [void][IO.Directory]::CreateDirectory($dir); $key=Read-Host 'Chave ElevenLabs' -AsSecureString; if ($key.Length -lt 20) {throw 'Chave curta demais'}; $key | ConvertFrom-SecureString | Set-Content -LiteralPath (Join-Path $dir 'elevenlabs.key') -Encoding ASCII"
if errorlevel 1 echo Falha ao configurar a voz. Verifique a chave da ElevenLabs.
:iniciar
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
