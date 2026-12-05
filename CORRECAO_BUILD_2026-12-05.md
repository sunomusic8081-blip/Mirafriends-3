# MiraFriends 1.0 — correção do build (05/12/2026)

## Alteração aplicada

O arquivo `BackupTools.tsx` foi ajustado para compatibilidade com as definições recentes de TypeScript/Web Crypto.

A API Web Crypto passou a receber cópias explícitas em `ArrayBuffer` para os parâmetros de chave, salt, IV e dados cifrados/decifrados. Isso evita a incompatibilidade entre `Uint8Array<ArrayBufferLike>` e `BufferSource` que interrompia `tsc --noEmit` no Render.

## O que foi preservado

- Criptografia PBKDF2 + SHA-256 e AES-GCM.
- Formato de backup `mirafriends`, versão `2`.
- Endpoints de exportação e restauração já usados pelo projeto.
- Demais arquivos, telas, módulos, assets e funcionalidades do pacote.

## Verificação

O trecho de Web Crypto corrigido passou em uma verificação isolada com TypeScript 5.8.3. A compilação completa do frontend não pôde ser executada neste ambiente porque a instalação local das dependências não terminou. Portanto, confirme o resultado no próximo build do Render antes de considerar o deploy aprovado.
