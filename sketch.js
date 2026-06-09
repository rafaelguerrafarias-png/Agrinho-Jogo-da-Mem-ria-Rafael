// --- CONFIGURAÇÕES DO JOGO ---
const COLUNAS = 4;
const LINHAS = 3;
const TOTAL_CARTAS = COLUNAS * LINHAS;
let cartas = [];
let primeiraCarta = null;
let segundaCarta = null;
let bloqueado = false;
let paresEncontrados = 0;
let score = 0;

// Lista de termos do Agronegócio (6 termos, cada um aparece 2 vezes para somar 12 cartas)
const TERMOS_AGRO = [
  '🚜\nTrator', '🌽\nMilho', '🐄\nVaca', 
  '🌱\nSoja', '🛸\nDrone', '🌾\nTrigo'
];

function setup() {
  createCanvas(600, 500);
  inicializarJogo();
}

function draw() {
  background('#e8f5e9'); // Fundo verde claro bem "agro"
  
  // Cabeçalho / Placar
  fill('#1b5e20');
  textAlign(CENTER, TOP);
  textSize(28);
  textStyle(BOLD);
  text("JOGO DA MEMÓRIA DO AGRO", width / 2, 20);
  
  textSize(18);
  textStyle(NORMAL);
  text(`Pares encontrados: ${paresEncontrados} / 6   |   Pontos: ${score}`, width / 2, 60);

  // Desenhar as cartas
  for (let carta of cartas) {
    carta.desenhar();
  }

  // Tela de Vitória
  if (paresEncontrados === TOTAL_CARTAS / 2) {
    telaVitoria();
  }
}

function mousePressed() {
  // Se a animação de erro estiver rodando, ignora o clique
  if (bloqueado) return;

  for (let carta of cartas) {
    // Verifica se clicou na carta e se ela já não está virada ou combinada
    if (carta.clicou(mouseX, mouseY) && !carta.virada && !carta.combinada) {
      carta.virada = true;

      if (!primeiraCarta) {
        primeiraCarta = carta;
      } else {
        segundaCarta = carta;
        checarPar();
      }
      break;
    }
  }
}

function checarPar() {
  if (primeiraCarta.conteudo === segundaCarta.conteudo) {
    // Acertou o par
    primeiraCarta.combinada = true;
    segundaCarta.combinada = true;
    paresEncontrados++;
    score += 10;
    resetarSelecao();
  } else {
    // Errou o par (espera 1 segundo para desvirar)
    bloqueado = true;
    setTimeout(() => {
      primeiraCarta.virada = false;
      segundaCarta.virada = false;
      score = max(0, score - 2); // Perde pontos se errar, mas não fica negativo
      resetarSelecao();
    }, 1000);
  }
}

function resetarSelecao() {
  primeiraCarta = null;
  segundaCarta = null;
  bloqueado = false;
}

function inicializarJogo() {
  cartas = [];
  paresEncontrados = 0;
  score = 0;
  
  // Cria a lista duplicada de itens
  let listaItens = [...TERMOS_AGRO, ...TERMOS_AGRO];
  
  // Algoritmo para embaralhar a lista (Fisher-Yates)
  for (let i = listaItens.length - 1; i > 0; i--) {
    let j = floor(random(i + 1));
    let temp = listaItens[i];
    listaItens[i] = listaItens[j];
    listaItens[j] = temp;
  }

  // Configuração de tamanhos e margens para centralizar o tabuleiro
  let larguraCarta = 110;
  let alturaCarta = 100;
  let espacamento = 15;
  let margemX = (width - (COLUNAS * larguraCarta + (COLUNAS - 1) * espacamento)) / 2;
  let margemY = 110;

  // Criar os objetos das cartas nas posições corretas da grade
  let indice = 0;
  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      let x = margemX + c * (larguraCarta + espacamento);
      let y = margemY + l * (alturaCarta + espacamento);
      cartas.push(new Carta(x, y, larguraCarta, alturaCarta, listaItens[indice]));
      indice++;
    }
  }
}

function telaVitoria() {
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);
  
  fill('#4caf50');
  stroke(255);
  strokeWeight(4);
  rect(width/2 - 175, height/2 - 80, 350, 160, 15);
  
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(26);
  textStyle(BOLD);
  text("Parabéns! 🎉", width / 2, height / 2 - 40);
  textSize(16);
  textStyle(NORMAL);
  text(`Você dominou a colheita!\nPontuação Final: ${score} pontos`, width / 2, height / 2 + 5);
  
  textSize(12);
  fill('#e8f5e9');
  text("Clique em qualquer lugar para reiniciar", width / 2, height / 2 + 50);
}

// Se o jogo acabou e o usuário clicar, reinicia
function mouseReleased() {
  if (paresEncontrados === TOTAL_CARTAS / 2) {
    inicializarJogo();
  }
}

// --- CLASSE DA CARTA ---
class Carta {
  constructor(x, y, w, h, conteudo) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.conteudo = conteudo;
    this.virada = false;
    this.combinada = false;
  }

  desenhar() {
    strokeWeight(2);
    if (this.virada || this.combinada) {
      // Frente da carta (Revelada)
      fill(255);
      stroke('#a5d6a7');
      rect(this.x, this.y, this.w, this.h, 10);
      
      // Conteúdo (Emoji + Texto)
      fill('#2e7d32');
      noStroke();
      textAlign(CENTER, CENTER);
      textSize(16);
      textStyle(BOLD);
      text(this.conteudo, this.x + this.w / 2, this.y + this.h / 2);
    } else {
      // Verso da carta (Escondida)
      fill('#2e7d32'); // Verde escuro
      stroke('#1b5e20');
      rect(this.x, this.y, this.w, this.h, 10);
      
      // Detalhe decorativo no verso
      fill('#4caf50');
      noStroke();
      ellipse(this.x + this.w / 2, this.y + this.h / 2, 40, 40);
      fill(255);
      textSize(20);
      textAlign(CENTER, CENTER);
      text('🌱', this.x + this.w / 2, this.y + this.h / 2);
    }
  }

  clicou(mx, my) {
    return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h;
  }
}
