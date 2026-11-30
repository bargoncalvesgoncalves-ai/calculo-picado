# Gonçalves — Controle Inteligente de Retiradas

MVP inicial para registrar retiradas de maços por loja a partir de fotos recebidas pelo WhatsApp.

## O que já está preparado
- Next.js + TypeScript (App Router)
- Prisma + PostgreSQL
- Cadastro de lojas, grupos do WhatsApp, funcionários e produtos
- Registro de fotos/retiradas com status `PENDING_REVIEW`
- API inicial para receber eventos de um adaptador WhatsApp
- Serviço de IA isolado em `src/lib/vision.ts` (a integração real será configurada depois)

> Importante: a identificação por foto deve ser confirmada por uma pessoa quando a confiança for baixa. O sistema não deve lançar contagens incertas automaticamente.

## Requisitos
- Node.js 20+
- PostgreSQL
- Conta de hospedagem (ex.: Vercel) e banco gerenciado
- Provedor de IA com visão, configurado por variável de ambiente
- Integração WhatsApp: avaliar primeiro a WhatsApp Business Platform. A API oficial tem limitações para leitura de mensagens em grupos; conexão por QR via bibliotecas não oficiais pode violar termos, desconectar ou causar bloqueio. O adaptador fica separado para permitir trocar a integração.

## Instalação
```bash
npm install
cp .env.example .env
# preencha DATABASE_URL e WEBHOOK_SECRET
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Abra http://localhost:3000

## API de entrada do WhatsApp (MVP)
`POST /api/whatsapp/inbound`

Cabeçalhos:
- `x-webhook-secret: <WEBHOOK_SECRET>`

JSON esperado:
```json
{
  "groupId": "id-do-grupo-no-provedor",
  "senderPhone": "+5511999999999",
  "messageId": "id-unico-da-mensagem",
  "imageUrl": "https://provedor/arquivo.jpg",
  "caption": "retirada do balcão"
}
```

O grupo precisa estar vinculado a uma loja no banco. O endpoint cria um registro pendente. A próxima etapa será baixar a imagem com segurança, armazená-la em bucket privado e chamar o serviço de visão.

## GitHub
Crie um repositório privado chamado `goncalves-controle`, extraia este ZIP e envie os arquivos:
```bash
git init
git add .
git commit -m "chore: estrutura inicial do controle Gonçalves"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/goncalves-controle.git
git push -u origin main
```

Nunca coloque chaves, tokens ou senhas no GitHub.
