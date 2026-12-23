# QR Code Studio

Aplicação para gerar, personalizar e baixar QR Codes a partir de textos ou URLs, usando a API pública do [goQR.me](https://goqr.me/api/). Desenvolvida para a avaliação técnica da Supranet.

**Stack:** Nuxt 4, Vue 3, TypeScript, Bun e Docker.

## Como rodar

Requisitos: Docker e conexão com a internet.

```bash
git clone https://github.com/camilaplevi/teste_dev_supra.git
cd teste_dev_supra

docker build -t qr-code-studio .
docker run -p 3000:3000 qr-code-studio
```

Acesse `http://localhost:3000`.

Se a porta 3000 estiver em uso, rode `docker run -p 3001:3000 qr-code-studio` e acesse `http://localhost:3001`.

### Variáveis de ambiente

Nenhuma é obrigatória.

| Variável | Padrão | Uso |
|---|---|---|
| `PORT` | `3000` | Porta do servidor dentro do container |
| `HOST` | `0.0.0.0` | Endereço em que o servidor escuta |
| `NUXT_QR_API_BASE_URL` | `https://api.qrserver.com/v1/create-qr-code/` | Endereço da API de QR Code |

### Desenvolvimento

```bash
bun install
bun run dev        # servidor local
bun run lint       # ESLint
bun run typecheck  # checagem de tipos
```

## Funcionalidades

- **Geração:** texto ou URL de até 900 caracteres.
- **Templates prontos:** texto livre, URL, Wi-Fi e contato, cada um com seus campos e validações.
- **Configurações:** tamanho, formato (PNG, SVG, JPEG ou GIF), cor do código, cor de fundo, correção de erro e margem.
- **Download** da imagem no formato escolhido.
- **Histórico:** os últimos 10 QR Codes, com miniatura, conteúdo, tamanho e formato. É possível reexibir, editar, excluir e limpar tudo, com confirmação antes de apagar. Os dados continuam disponíveis após fechar o navegador.
- **Feedback:** estado de carregamento, mensagens de erro e avisos ao gerar, salvar, carregar, excluir e limpar.
- **Layout responsivo**, do celular ao desktop.
- **Tema claro e escuro:** segue o sistema e pode ser alternado no cabeçalho.

### Acessibilidade

- **Contraste do QR Code:** combinações de cores com contraste abaixo de 3:1, calculado pela fórmula da WCAG, são recusadas, porque o código ficaria difícil de ler. A regra vale no formulário e no servidor.
- **Contraste da interface:** as cores dos textos foram escolhidas para ter pelo menos 4,5:1 nos temas claro e escuro.
- **Teclado:** os templates, o formulário e os modais podem ser usados sem mouse, com foco visível.
- **Leitores de tela:** os campos têm rótulos, e os erros e avisos são anunciados.
- **Movimento reduzido:** as animações respeitam a preferência do sistema.

## Arquitetura

```
app/
  pages/index.vue       Página principal
  layouts/default.vue   Cabeçalho comum
  components/           Formulário, resultado, histórico e modais de confirmação
  composables/          Estado e regras: geração, histórico e carrossel
  services/             Chamadas HTTP do navegador para o servidor
  assets/css/main.css   Paleta de cores e estilos globais
server/api/             Proxy para a API do goQR.me
shared/utils/
  qrcode.ts             Tipos, limites e validação
  templates.ts          Tipos, validação e formato de cada template
```

### Decisões técnicas

- **Validação compartilhada:** as mesmas regras, em `shared/`, rodam no navegador, para resposta imediata, e no servidor, que não confia nos dados recebidos.
- **Estado em composables:** a aplicação tem uma única página, então `useQrCode` e `useQrHistory` bastam, sem uma store global.
- **Histórico no `localStorage`:** são salvas só as configurações, não as imagens. Os dados são validados na leitura, e conteúdo corrompido é ignorado.
- **Templates separados da tela:** cada template só monta o texto que vai no QR Code, então a API e o restante do fluxo não mudam.
- **Senha do Wi-Fi protegida:** QR Codes de Wi-Fi não entram no histórico nem no cache, porque a senha faz parte do conteúdo.
- **Recursos nativos:** os modais usam `<dialog>` e o carrossel usa rolagem com CSS, sem bibliotecas extras.
- **Desempenho:** miniaturas com carregamento sob demanda e cache de 1 hora nas imagens.
- **Docker em duas etapas:** a imagem final contém só o resultado do build e roda com um usuário sem privilégios de administrador.
- **Tema em cookie:** o servidor lê a escolha e já envia a página no tema certo.

## Integração com o goQR.me

O navegador não chama a API externa diretamente:

```
Navegador → GET /api/qrcode → goQR.me (create-qr-code)
```

A rota `server/api/qrcode.get.ts` valida os parâmetros, monta a URL, chama a API e devolve a imagem. Assim, a aplicação não depende de CORS e o tratamento de erros fica em um só lugar:

| Situação | Status |
|---|---|
| Parâmetros inválidos | `400` |
| Erro da API ou resposta que não é imagem | `502` |
| API sem resposta em até 10 segundos | `504` |

Em todos esses casos, o usuário recebe uma mensagem em português e o que ele digitou é mantido.