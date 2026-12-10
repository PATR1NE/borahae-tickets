# BorahaeTickets

Protótipo de aplicação web (SPA) para visualização de shows e reserva de ingressos, desenvolvido com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** e **Lucide React**.

🔗 **Deploy na Vercel:** [https://borahae-tickets.vercel.app/](https://borahae-tickets.vercel.app/)

---

## Sobre o projeto

O **BorahaeTickets** simula o fluxo completo de compra de ingressos de shows: navegação pelos eventos disponíveis, escolha de setor, tipo de ingresso (*Inteira* ou *Meia*) e quantidade, gerenciamento do carrinho, preenchimento dos dados da compra e consulta do histórico de pedidos.

Por não haver conexão com API ou banco de dados externo, todo o estado da aplicação — contas, sessão ativa, carrinho e pedidos confirmados — é salvo no **`localStorage`** do navegador. Cada item do carrinho e cada pedido é vinculado ao `userId` da conta autenticada, garantindo que cada usuário veja apenas os próprios dados mesmo em ambiente local.

> **Nota:** os eventos, datas, locais e valores exibidos são fictícios para fins de prototipagem.

---

## Funcionalidades

* **Vitrine de shows (`/`):** banner carrossel com rotação automática e listagem em cards dos shows disponíveis (*HANEUL*, *Maré Vermelha* e *Os Lunares*).
* **Detalhes e reserva (`/shows/[id]`):** seleção de setor, tipo (*Inteira* ou *Meia*), quantidade e cálculo de subtotal, respeitando o limite máximo de **4 ingressos por CPF** (somando pedidos já confirmados e itens no carrinho).
* **Autenticação (`/login`):** abas de **Entrar** e **Criar conta**, com validação de CPF (11 dígitos) e regras de senha (mínimo de 8 caracteres, letra maiúscula, letra minúscula, número e caractere especial).
* **Carrinho (`/cart`):** rota protegida por login que lista os ingressos da conta, permite remover itens, calcula a **taxa de serviço de 10%** e leva ao checkout.
* **Dados da compra (`/checkout`):** formulário com nome, CPF, e-mail, telefone, escolha de forma de pagamento (*Pix*, *Cartão de crédito* ou *Boleto*), documento de meia-entrada (incluindo *Não aplicável*) e aceite de termos.
* **Meus pedidos (`/pedidos`):** exibe os pedidos confirmados da conta logada com código, data, forma de pagamento, status, itens e valor total pago.

---

## Telas do projeto

* **Página inicial:** `![Página inicial](./docs/screenshots/home.jpeg)`
* **Escolha de setores e ingressos:** `![Detalhes do show]`
* `(./docs/screenshots/show-haneul.jpeg)`
* `(./docs/screenshots/show-marevermela.jpeg)`
* `(./docs/screenshots/show-oslunares.jpeg)`
* **Carrinho:** `![Carrinho de compras](./docs/screenshots/carrinho.jpeg)`
* **Dados da compra:** `![Dados da compra](./docs/screenshots/checkout.jpeg)`
* **Meus pedidos:** `![Meus pedidos](./docs/screenshots/pedidos.jpeg)`

---

## Tecnologias utilizadas

* **Next.js** (App Router)
* **React**
* **TypeScript**
* **Tailwind CSS**
* **Lucide React** (ícones SVG)

---

## Como executar localmente

### Pré-requisitos

* **Node.js** (v20 ou superior recomendado)
* **npm**

### Passo a passo

1. Clone o repositório:
   ```bash
   git clone [https://github.com/PATR1NE/BorahaeTickets.git] (https://github.com/PATR1NE/BorahaeTickets.git)
1. Acesse a pasta do projeto:

   `cd SEU-REPOSITORIO`

2. Instale as dependências:
   `npm install`

3. Inicie o servidor de desenvolvimento:
   `npm run dev`

4. Abra http://localhost:3000 no navegador.

## Outros comandos úteis

# Gerar build de produção
   `npm run build`

# Rodar o build de produção localmente
   `npm run start`

# Verificar problemas de lint
   `npm run lint`
