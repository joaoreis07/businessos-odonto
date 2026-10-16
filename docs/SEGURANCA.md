# Segurança — segredos e pasta sincronizada

## Regra

Nunca deixe `.env`, `.env.local` ou outro arquivo com segredo numa pasta sincronizada (Dropbox, Drive, OneDrive ou equivalente). Esses arquivos ficam só na máquina de trabalho, fora da pasta sincronizada, ou no painel do provedor (Vercel, banco). Não commite segredo. O `.env.example` só tem placeholder.

Se um segredo já passou por pasta sincronizada, troque-o. Apagar o arquivo da pasta não apaga a cópia que o serviço de sync já guardou.

## AUTH_SECRET

Quem troca: o dono do produto. Este documento não traz valor novo nem o valor atual.

1. Gere um segredo novo na sua máquina, fora de qualquer pasta sincronizada: `openssl rand -base64 32`.
2. Grave o valor só no ambiente que a aplicação lê (`.env` local fora do Dropbox, ou variável do provedor). Não cole em chat, issue, print nem documento.
3. Apague o `.env` antigo da pasta sincronizada e esvazie a lixeira do sync, se ela existir.
4. Reinicie o servidor. As sessões antigas deixam de valer; todo mundo entra de novo.
5. Não reutilize o segredo de desenvolvimento em produção. Produção ganha um valor exclusivo.

## VERCEL_OIDC_TOKEN

Esse token fica em `.env.local` quando a CLI da Vercel grava o vínculo do projeto. Também não reproduza o valor.

1. Saia da CLI: `vercel logout`.
2. Apague `.env.local` da pasta sincronizada (e a lixeira do sync).
3. No painel da Vercel, revogue o token de acesso que a CLI usava, se ainda estiver listado.
4. Se precisar da CLI de novo, entre outra vez a partir de uma pasta que não seja sincronizada. O token novo não volta para o Dropbox.
