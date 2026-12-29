# Nexus IA

Assistente de voz em português brasileiro. O modo padrão usa o Gemini e a voz do navegador. Dispensa assinatura e login do Claude.

## Windows

1. Feche a versão anterior, extraia o ZIP em uma pasta nova e abra **Iniciar.cmd**. O instalador verifica o Node.js e instala as dependências.
2. Crie uma chave no [Google AI Studio](https://aistudio.google.com/apikey). Para usar a cota gratuita, escolha um projeto elegível sem faturamento ativado. A disponibilidade e os limites variam conforme o projeto, modelo e região.
3. Cole a chave **apenas no terminal local** e pressione Enter. O Windows protege a chave com a conta atual em `%LOCALAPPDATA%\Nexus-IA\gemini.key`. Para substituir a chave, execute `.\Iniciar.cmd trocar` no PowerShell da pasta.
4. Abra o endereço local mostrado no terminal, normalmente http://localhost:5173, no Chrome ou Edge. Clique em **INICIAR** e permita o microfone. Diga “Nexus, como funciona a energia solar?”. A barra de espaço também ativa a escuta.
5. Mantenha o terminal aberto. Para encerrar, pressione Ctrl+C.

## Privacidade e recursos

O navegador pode processar o áudio online. O servidor local envia a transcrição e até seis interações anteriores ao Google. Não compartilhe dados sensíveis. O contexto termina ao fechar a conexão. Consulte os [termos da API](https://ai.google.dev/gemini-api/terms) e os [preços](https://ai.google.dev/gemini-api/docs/pricing).

O modo Gemini conversa por voz. Controle de dispositivos, e-mail e ferramentas MCP pertencem ao [modo Claude opcional](docs/claude.md).

## Outros sistemas

Com Node.js 22.12+ ou 24 LTS, execute `npm ci`, defina `GEMINI_API_KEY` no ambiente do servidor e execute `npm start`. Nunca use o prefixo VITE_ para a chave. Para escolher outro modelo compatível com generateContent, defina `NEXUS_GEMINI_MODEL` antes de iniciar.

Adaptado de [adewaskar/jarvis](https://github.com/adewaskar/jarvis), de Aditya Dewaskar, sob licença MIT. As faixas musicais originais não estão incluídas.
