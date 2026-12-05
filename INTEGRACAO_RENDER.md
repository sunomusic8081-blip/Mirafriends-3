# MiraFriends 1.0 — conexão com o servidor Render

O frontend foi configurado para usar, por padrão:

`https://server-1-ef73.onrender.com`

A URL também pode ser substituída sem editar o código, definindo `VITE_API_URL` nas variáveis do Static Site e fazendo um novo deploy.

## Configuração do site no Render

- **Service type:** Static Site
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment (opcional):** `VITE_API_URL=https://server-1-ef73.onrender.com`

## CORS no serviço do servidor

No serviço `Server-1`, abra **Environment** e configure:

`CORS_ORIGINS=https://SEU-SITE.onrender.com`

Troque o valor pelo domínio exato do Static Site do MiraFriends. Inclua `https://`, não coloque caminho (`/api`) e não acrescente barra no final. Se publicar o frontend em mais de um domínio, separe as origens por vírgulas.

O servidor usa a mesma lista para Express e Socket.IO. Portanto, a origem exata do site precisa estar na variável para chamadas HTTP e recursos em tempo real.

## Funcionalidades ligadas ao backend

| Área do MiraFriends | Recursos/rotas consumidos |
|---|---|
| Conexão e diagnóstico | `GET /api/health`, `GET /api/bootstrap`, `GET /api/miraculous` |
| Conta | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/recover`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-password`, `DELETE /api/me` |
| Perfil | `GET/PATCH /api/me/profile`, `GET /api/users`, `GET /api/users/:username` |
| Amizades e seguidores | `/api/friends/*`, `/api/follows/*` |
| Feed e stories | `/api/posts/*`, `/api/comments/*`, `/api/stories/*` |
| MiraDM | `/api/messages/*` e eventos Socket.IO de conversa/mensagem |
| Kwamis | `/api/kwami/*` e `/api/knowledge/*?agent=kwami` |
| Mirax | `/api/mirax/*` e `/api/knowledge/*?agent=mirax` |
| MiraGames | `/api/games/*`, `/api/preferences/game_progress` e eventos Socket.IO de sala/jogador |
| MiraEvents | `/api/events/*` |
| Chamadas | `/api/calls/*` e Socket.IO `call:watch` / `call:signal` |
| Equipes | `/api/teams/*`, `/api/team-invitations/*` |
| Notificações | `/api/notifications/*`, `/api/push/*` e evento `notification:new` |
| Contas oficiais | `/api/official-accounts/*` |
| Backups | `/api/backups/*` |
| MiraADM | `/api/admin/*` |
| Uploads | `POST /api/media/upload` |

## O que depende de configuração adicional

- **PostgreSQL:** `DATABASE_URL` precisa apontar para o banco configurado no servidor.
- **Upload de fotos, vídeos e áudios:** requer storage compatível com S3 e as variáveis `S3_ENDPOINT` (quando aplicável), `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` e `S3_PUBLIC_BASE_URL`.
- **Notificações Web Push:** requer `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY`.
- **Chamadas em redes diferentes:** STUN já é usado; TURN em `TURN_SERVERS_JSON` melhora a conexão quando NAT/firewalls impedem a ligação direta.
- **MiraADM:** requer que a primeira conta seja `OWNER` e que o servidor tenha `MF_ADMIN_ACCESS_KEY` configurada. O endereço `#owner-console` não concede privilégios sozinho.

A tela de entrada agora consulta `/api/health` e mostra o estado da API. Uma falha nesse teste pode indicar serviço ainda iniciando, banco indisponível ou CORS bloqueando o domínio do site.
