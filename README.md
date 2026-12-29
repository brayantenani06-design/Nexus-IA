# Nexus IA

Assistente de voz em português brasileiro. O modo padrão usa o Gemini com pesquisa Google e voz ElevenLabs opcional. Dispensa assinatura e login do Claude.

## Windows

1. Feche a versão anterior, extraia o ZIP em uma pasta nova e abra **Iniciar.cmd**. O instalador verifica o Node.js e instala as dependências.
2. Crie uma chave no [Google AI Studio](https://aistudio.google.com/apikey). Para usar a cota gratuita, escolha um projeto elegível sem faturamento ativado. A disponibilidade e os limites variam conforme o projeto, modelo e região.
3. Cole a chave **apenas no terminal local** e pressione Enter. O Windows protege a chave com a conta atual em `%LOCALAPPDATA%\Nexus-IA\gemini.key`. Para substituir a chave, execute `.\Iniciar.cmd trocar` no PowerShell da pasta.
4. Para configurar a voz, escolha **S** no terminal, adicione [a voz selecionada](https://elevenlabs.io/voices/9375G6zswFk7v9bKTVQF) à sua biblioteca e cole uma [chave ElevenLabs](https://elevenlabs.io/app/settings/api-keys) autorizada para Text to Speech. Escolha **N** para usar a voz do navegador.
5. Abra o endereço local mostrado no terminal, normalmente http://localhost:5173, no Chrome ou Edge. Clique em **INICIAR** e permita o microfone. Diga “Nexus, como funciona a energia solar?”. A barra de espaço também ativa a escuta.
6. Mantenha o terminal aberto. Para encerrar, pressione Ctrl+C.

## Pesquisa e voz

Diga “Nexus, pesquise as notícias de tecnologia de hoje”. O Gemini decide quando consultar o Google. Quando a resposta inclui fontes, abra os links no painel Pesquisa Google. Confira dados importantes nas fontes. A pesquisa pode consumir cota ou gerar cobranças em projetos com faturamento.

A voz configurada usa Eleven Turbo v2.5 em português. Pressione T para testar o áudio. Se a síntese falhar, o Nexus tenta a voz do navegador. Verifique se o seu plano permite a voz e se há créditos. O texto para síntese é enviado à ElevenLabs. No modo Gemini, o reconhecimento de voz continua no navegador.

Para trocar a chave de voz, feche o Nexus e execute `.\Iniciar.cmd voz` no PowerShell da pasta. O arquivo protegido é `%LOCALAPPDATA%\Nexus-IA\elevenlabs.key`. Em outros sistemas, use `ELEVENLABS_API_KEY` no ambiente do servidor. Nunca envie chaves ao GitHub ou ao chat.

## Privacidade e recursos

O navegador pode processar o áudio online. O servidor local envia a transcrição e até seis interações anteriores ao Google. Não compartilhe dados sensíveis. O contexto termina ao fechar a conexão. Consulte os [termos da API](https://ai.google.dev/gemini-api/terms) e os [preços](https://ai.google.dev/gemini-api/docs/pricing).

O modo Gemini conversa por voz. Controle de dispositivos, e-mail e ferramentas MCP pertencem ao [modo Claude opcional](docs/claude.md).

## Outros sistemas

Com Node.js 22.12+ ou 24 LTS, execute `npm ci`, defina `GEMINI_API_KEY` no ambiente do servidor e execute `npm start`. Nunca use o prefixo VITE_ para a chave. Para escolher outro modelo compatível com generateContent, defina `NEXUS_GEMINI_MODEL` antes de iniciar.

Adaptado de [adewaskar/jarvis](https://github.com/adewaskar/jarvis), de Aditya Dewaskar, sob licença MIT. As faixas musicais originais não estão incluídas.
