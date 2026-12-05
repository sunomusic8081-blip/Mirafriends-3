# Cobertura da interface

- Login/cadastro username+senha, seleção de Miraculous e recuperação por código.
- Feed: criação textual, privacidade, proteção 🪬, reação, comentários, salvamento e stories de 24h.
- Explorar usuários e enviar solicitação de amizade/seguir.
- MiraDM: lista de conversas, pesquisa de usuários, busca por mensagens, mensagens de texto em tempo real.
- Kwamis: seleção dos 19, perfis/personas, presença, nascimento, alimentação, perguntas e chat textual.
- Mirax: categorias e perguntas predefinidas, resposta local e leitura por TTS do dispositivo.
- MiraGames: seis cenários Three.js temáticos diferentes, com objetivos distintos, movimentação, interação e gravação do progresso; lobbies no backend.
- MiraEvents: criar eventos e participar.
- Chamadas: fluxo WebRTC e sinalização Socket.IO, recusa, encerramento/saída e histórico recente.
- Equipes: criar e enviar sinal.
- Notificações: listagem/leitura e inscrição Web Push.
- Perfil: edição de nome, bio e privacidade.
- Configurações: push, contas oficiais, backup `.mirafriends` cifrado e exclusão de conta.
- MiraADM: acessível por hash privado `#owner-console`, invisível na navegação comum; desbloqueio exige OWNER + chave extra do servidor.

Limitações honestas: o frontend não contém os pesos de um modelo generativo; a busca local estruturada continua funcionando. TTS depende da voz do navegador/dispositivo. A chamada precisa TURN para melhor atravessar NAT/firewalls. Upload exige storage S3 persistente. O motor 3D apresenta seis ambientes e objetivos distintos, mas ainda não oferece histórias ramificadas, inventário completo ou física multiplayer autoritativa. O backup criptografado cobre os registros relacionais listados no backend; os bytes dos arquivos continuam no bucket S3. Recursos não expostos na interface continuam acessíveis apenas via API documentada quando aplicável.
