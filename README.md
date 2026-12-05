# MiraFriends 1.0 — Frontend React + TypeScript + Vite

Frontend PWA responsivo do MiraFriends 1.0. Os arquivos da interface e os assets estão diretamente na raiz do pacote; os nomes são prefixados para não colidirem ao reunir as partes.

## Render Static Site

- Build: `npm install --include=dev && npm run build`
- Publish Directory: `dist`
- Environment de build obrigatória: `VITE_API_URL=https://URL-DO-SERVIDOR.onrender.com`. Sem essa variável, o app mostra um erro de configuração em vez de tentar acessar um domínio fictício.
- O `render.yaml` configura a regra SPA para servir `index.html` nas rotas do app.

## Partes ZIP

Extraia todas as partes `MiraFriends_Parte_XX.zip` na mesma raiz do mesmo repositório. Não extraia cada parte em uma subpasta. Cada ZIP tem no máximo 100 arquivos (100 + 100 + 59).

## Funcionalidades e limites técnicos

A interface usa React, TypeScript, Vite, Socket.IO Client, WebRTC, Three.js, Web Crypto AES-GCM e PWA. Câmera, microfone, notificações e TTS dependem das permissões e recursos do navegador/dispositivo. O conteúdo JSON de Kwamis/Mirax é incluído para perguntas predefinidas e busca textual offline; isso não equivale a um modelo generativo embarcado. Feed, mensagens, sincronização, chamadas e ações persistentes precisam do backend publicado.

Uploads exigem S3 completo no backend, incluindo `S3_PUBLIC_BASE_URL`. Push exige VAPID e suporte do navegador. Chamadas podem exigir TURN. O recurso de backup cifra o snapshot no navegador, mas arquivos binários permanecem no armazenamento S3; preserve o bucket para manter as mídias.

O MiraADM não aparece no menu. A tela pode ser aberta com o fragmento `#owner-console`, mas só funciona com sessão OWNER e chave adicional validada no servidor.
