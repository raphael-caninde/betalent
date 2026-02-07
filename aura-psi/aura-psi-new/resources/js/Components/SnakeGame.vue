<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  width: {
    type: Number,
    default: 400
  },
  height: {
    type: Number,
    default: 400
  },
  speed: {
    type: Number,
    default: 10
  },
  tileSize: {
    type: Number,
    default: 20
  },

});

const emit = defineEmits(['score-change']);

const canvasRef = ref(null);
const score = ref(0);
const gameActive = ref(false);

// Variáveis de estado do jogo
let ctx = null;
let gridSize = props.tileSize;
let tileCountX = Math.floor(props.width / gridSize);
let tileCountY = Math.floor(props.height / gridSize);
let x = 10;
let y = 10;
let dx = 0;
let dy = 0;
let appleX = 15;
let appleY = 15;
let trail = [];
let tail = 5;
let gameInterval = null;
let lastDirectionChange = 0; // Controle de tempo para evitar múltiplas mudanças rápidas
let gameSpeed = props.speed; // Velocidade atual do jogo
let gameOver = false; // Estado de game over
let gameStarted = false; // Flag para verificar se o jogo começou com movimento
let highScore = 0; // Armazenar pontuação máxima

// Inicializar o jogo quando o componente for montado
onMounted(() => {
  // Inicializa o canvas mas não inicia o jogo automaticamente
  initializeCanvas();
  
  // Redesenhar a tela de boas-vindas quando o tamanho do canvas mudar
  const resizeObserver = new ResizeObserver(() => {
    if (!gameActive.value) {
      drawWelcomeScreen();
    }
  });
  
  if (canvasRef.value) {
    resizeObserver.observe(canvasRef.value);
  }
  
  // Limpar o observer quando o componente for desmontado
  onUnmounted(() => {
    resizeObserver.disconnect();
  });
  
  drawWelcomeScreen();
});

// Limpar intervalo quando o componente for desmontado
onUnmounted(() => {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
  
  window.removeEventListener('keydown', keyPush);
  gameActive.value = false;
  
  // Não chamamos stopGame() aqui, pois ele tenta acessar o canvas
  // que já pode ter sido removido
});

// Inicializa o canvas e o contexto
function initializeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  
  ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Não foi possível obter o contexto 2d do canvas');
    return;
  }
  
  // Define os tamanhos do canvas
  canvas.width = props.width;
  canvas.height = props.height;
  
  // Recalcula o número de células com base no tamanho atual do canvas
  tileCountX = Math.floor(props.width / gridSize);
  tileCountY = Math.floor(props.height / gridSize);
  
  // Inicializa o jogo com valores padrão
  resetGame();
}

// Desenha uma tela de boas-vindas atraente
function drawWelcomeScreen() {
  if (!ctx || !canvasRef.value) return;
  
  // Atualizar dimensões do canvas conforme props atuais
  const currentWidth = props.width;
  const currentHeight = props.height;
  
  // Fundo gradiente
  const gradient = ctx.createLinearGradient(0, 0, currentWidth, currentHeight);
  gradient.addColorStop(0, '#1E293B');
  gradient.addColorStop(1, '#0F172A');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, currentWidth, currentHeight);
  
  // Desenha um padrão de grade suave
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.2)';
  ctx.lineWidth = 1;
  
  const cellSize = Math.max(20, Math.floor(currentWidth / 20)); // Células adaptativas
  
  for (let i = 0; i <= currentWidth; i += cellSize) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, currentHeight);
    ctx.stroke();
  }
  
  for (let i = 0; i <= currentHeight; i += cellSize) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(currentWidth, i);
    ctx.stroke();
  }
  
  // Calcula escala baseada no tamanho do canvas
  const scale = Math.min(currentWidth, currentHeight) / 400; // Normalizado para 400px
  
  // Desenha uma cobra estilizada com escala adaptativa
  const snakeX = currentWidth / 2 - (60 * scale);
  const snakeY = currentHeight / 2 - (30 * scale);
  
  // Corpo da cobra
  ctx.fillStyle = '#8B5CF6';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(snakeX + i * (15 * scale), snakeY, 12 * scale, 12 * scale);
  }
  
  // Maçã
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(snakeX + (100 * scale), snakeY + (6 * scale), 6 * scale, 0, Math.PI * 2);
  ctx.fill();
  
  // Ajusta tamanho das fontes com base na escala
  const titleSize = Math.max(16, Math.floor(24 * scale));
  const subtitleSize = Math.max(12, Math.floor(16 * scale));
  const textSize = Math.max(10, Math.floor(14 * scale));
  
  // Título
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `bold ${titleSize}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('SNAKE GAME', currentWidth / 2, currentHeight / 2.2- (60 * scale));
  
  // Subtítulo com margem inferior de 5px
  ctx.fillStyle = '#94A3B8';
  
  ctx.font = `${subtitleSize}px Arial, sans-serif`;
  ctx.fillText('Divirta-se enquanto aguarda!', currentWidth / 2, currentHeight / 2.2 - (30 * scale));
  
  // Instruções adaptativas (mais concisas para mobile)
  ctx.fillStyle = '#CBD5E1';
  ctx.font = `${textSize}px Arial, sans-serif`;
  
  // Verifica se o canvas é pequeno o suficiente para ser considerado mobile
  if (currentWidth < 300) {
    // Versão mais compacta para mobile
    ctx.fillText('Use os botões para jogar', currentWidth / 2, currentHeight / 2 + (55 * scale));
  } else {
    ctx.fillText('Use as setas do teclado para controlar a cobra', currentWidth / 2, currentHeight / 2.3 + (55 * scale));
    ctx.fillText('Colete as maçãs para aumentar sua pontuação', currentWidth / 2, currentHeight / 2.3 + (75 * scale));
  }
  
  // Botão de início adaptativo
  const buttonWidth = Math.max(100, 120 * scale);
  const buttonHeight = Math.max(35, 40 * scale);
  const buttonX = (currentWidth - buttonWidth) / 2;
  const buttonY = currentHeight / 2.2 + (100 * scale);
  
  // Sombra do botão
  ctx.fillStyle = 'rgba(79, 70, 229, 0.3)';
  ctx.fillRect(buttonX + 2, buttonY + 2, buttonWidth, buttonHeight);
  
  // Botão
  const buttonGradient = ctx.createLinearGradient(0, buttonY, 0, buttonY + buttonHeight);
  buttonGradient.addColorStop(0, '#6366F1');
  buttonGradient.addColorStop(1, '#4F46E5');
  ctx.fillStyle = buttonGradient;
  ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
  
  // Texto do botão
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(14, 16 * scale)}px Arial, sans-serif`;
  ctx.fillText('JOGAR', currentWidth / 2, buttonY + buttonHeight/2 + 5);
  
  // Adicionando evento de clique para o botão desenhado no canvas
  if (canvasRef.value) {
    canvasRef.value.addEventListener('click', function(event) {
      if (!canvasRef.value) return; // Verificação adicional para segurança
      
      const rect = canvasRef.value.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      if (
        mouseX >= buttonX && 
        mouseX <= buttonX + buttonWidth && 
        mouseY >= buttonY && 
        mouseY <= buttonY + buttonHeight
      ) {
        startGame();
      }
    });
    
    // Adicionando evento para mudar o cursor
    canvasRef.value.addEventListener('mousemove', function(event) {
      if (!canvasRef.value) return; // Verificação adicional
      
      const rect = canvasRef.value.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      if (
        mouseX >= buttonX && 
        mouseX <= buttonX + buttonWidth && 
        mouseY >= buttonY && 
        mouseY <= buttonY + buttonHeight
      ) {
        canvasRef.value.style.cursor = 'pointer';
      } else {
        canvasRef.value.style.cursor = 'default';
      }
    });
    
    // Resetar o cursor quando o mouse sai do canvas
    canvasRef.value.addEventListener('mouseleave', function() {
      if (canvasRef.value) {
        canvasRef.value.style.cursor = 'default';
      }
    });
  }
}

// Método público para iniciar o jogo - chamado pelo componente pai
function startGame() {
  if (gameActive.value) return; // Evita iniciar o jogo várias vezes
  
  // Garante que o canvas está pronto
  if (!ctx) {
    initializeCanvas();
  }
  
  // Atualiza tileCountX e tileCountY com base no tamanho atual do canvas
  tileCountX = Math.floor(props.width / gridSize);
  tileCountY = Math.floor(props.height / gridSize);
  
  resetGame();
  gameActive.value = true;
  
  // Adiciona listener para as teclas - foca o canvas para capturar teclas
  window.addEventListener('keydown', keyPush);
  canvasRef.value.focus();
  
  // Inicia o loop do jogo
  gameInterval = setInterval(gameLoop, 1000 / props.speed);
}

// Método público para parar o jogo - chamado pelo componente pai
function stopGame() {
  gameActive.value = false;
  window.removeEventListener('keydown', keyPush);
  
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
  
  // Verifica se o canvas ainda existe antes de redesenhar a tela de boas-vindas
  if (ctx && canvasRef.value) {
    drawWelcomeScreen();
  }
}

// Loop principal do jogo
function gameLoop() {
  if (!gameActive.value || !ctx) return;
  
  // Se o jogo estiver no estado de game over, mostrar tela de game over
  if (gameOver) {
    drawGameOverScreen();
    return;
  }
  
  // Se o jogo não começou movimento, desenha a mensagem de ajuda e não atualiza posição
  if (!gameStarted) {
    // Desenha tudo normalmente, mas não move a cobra ainda
    drawStaticGameScreen();
    return;
  }
  
  // Atualiza a posição da cobra
  x += dx;
  y += dy;
  
  // Implementa a lógica de "passar através" das bordas com os valores corretos de tileCountX e tileCountY
  if (x < 0) x = tileCountX - 1;
  if (x >= tileCountX) x = 0;
  if (y < 0) y = tileCountY - 1;
  if (y >= tileCountY) y = 0;
  
  // Desenha o fundo
  ctx.fillStyle = "#1F2937"; // Fundo escuro
  ctx.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height);
  
  // Desenha a grade suave para melhorar a visualização
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.1)';
  ctx.lineWidth = 0.5;
  
  for (let i = 0; i <= tileCountX * gridSize; i += gridSize) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, tileCountY * gridSize);
    ctx.stroke();
  }
  
  for (let i = 0; i <= tileCountY * gridSize; i += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(tileCountX * gridSize, i);
    ctx.stroke();
  }
  
  // Desenha a cobra
  ctx.fillStyle = "#8B5CF6"; // Roxo
  for (let i = 0; i < trail.length; i++) {
    // Adiciona um efeito gradiente para a cobra
    const alpha = 0.5 + (i / trail.length) * 0.5;
    ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`;
    
    // Cabeça da cobra com design diferente
    if (i === trail.length - 1) {
      // Desenha a cabeça da cobra como um círculo
      ctx.beginPath();
      ctx.arc(
        trail[i].x * gridSize + gridSize/2,
        trail[i].y * gridSize + gridSize/2,
        gridSize/2 - 1,
        0,
        Math.PI * 2
      );
      ctx.fill();
      
      // Adiciona "olhos" à cabeça da cobra
      ctx.fillStyle = "white";
      
      // Posição dos olhos baseada na direção
      let eyeOffsetX1 = 0, eyeOffsetY1 = 0;
      let eyeOffsetX2 = 0, eyeOffsetY2 = 0;
      
      if (dx === 1) { // Direita
        eyeOffsetX1 = 3; eyeOffsetY1 = -3;
        eyeOffsetX2 = 3; eyeOffsetY2 = 3;
      } else if (dx === -1) { // Esquerda
        eyeOffsetX1 = -3; eyeOffsetY1 = -3;
        eyeOffsetX2 = -3; eyeOffsetY2 = 3;
      } else if (dy === -1) { // Cima
        eyeOffsetX1 = -3; eyeOffsetY1 = -3;
        eyeOffsetX2 = 3; eyeOffsetY2 = -3;
      } else if (dy === 1) { // Baixo
        eyeOffsetX1 = -3; eyeOffsetY1 = 3;
        eyeOffsetX2 = 3; eyeOffsetY2 = 3;
      } else {
        // Sem movimento ou posição padrão
        eyeOffsetX1 = -3; eyeOffsetY1 = -3;
        eyeOffsetX2 = 3; eyeOffsetY2 = -3;
      }
      
      // Desenhar olhos
      ctx.beginPath();
      ctx.arc(
        trail[i].x * gridSize + gridSize/2 + eyeOffsetX1,
        trail[i].y * gridSize + gridSize/2 + eyeOffsetY1,
        gridSize/8,
        0,
        Math.PI * 2
      );
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(
        trail[i].x * gridSize + gridSize/2 + eyeOffsetX2,
        trail[i].y * gridSize + gridSize/2 + eyeOffsetY2,
        gridSize/8,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      // Corpo da cobra como retângulos arredondados
      const radius = 4;
      const rectX = trail[i].x * gridSize + 1;
      const rectY = trail[i].y * gridSize + 1;
      const rectWidth = gridSize - 2;
      const rectHeight = gridSize - 2;
      
      ctx.beginPath();
      ctx.moveTo(rectX + radius, rectY);
      ctx.lineTo(rectX + rectWidth - radius, rectY);
      ctx.arcTo(rectX + rectWidth, rectY, rectX + rectWidth, rectY + radius, radius);
      ctx.lineTo(rectX + rectWidth, rectY + rectHeight - radius);
      ctx.arcTo(rectX + rectWidth, rectY + rectHeight, rectX + rectWidth - radius, rectY + rectHeight, radius);
      ctx.lineTo(rectX + radius, rectY + rectHeight);
      ctx.arcTo(rectX, rectY + rectHeight, rectX, rectY + rectHeight - radius, radius);
      ctx.lineTo(rectX, rectY + radius);
      ctx.arcTo(rectX, rectY, rectX + radius, rectY, radius);
      ctx.closePath();
      ctx.fill();
    }
    
    // Verifica colisão com o próprio corpo
    if (trail[i].x === x && trail[i].y === y && i < trail.length - 1) {
      // Só detecta colisão se o jogo tiver começado (evita game over imediato)
      if (gameStarted && (dx !== 0 || dy !== 0)) {
        // Atualiza high score se necessário
        if (score.value > highScore) {
          highScore = score.value;
        }
        
        // Colisão detectada, game over
        gameOver = true;
      }
    }
  }
  
  // Adiciona a posição atual ao rastro
  trail.push({ x, y });
  
  // Remove posições antigas se necessário
  while (trail.length > tail) {
    trail.shift();
  }
  
  // Verifica se comeu a maçã
  if (appleX === x && appleY === y) {
    tail++;
    score.value++;
    
    // Atualiza o recorde se necessário
    if (score.value > highScore) {
      highScore = score.value;
    }
    
    emit('score-change', score.value); // Emite o evento de mudança de pontuação
    placeApple();
    
    // Aumenta levemente a velocidade a cada 5 pontos
    if (score.value % 5 === 0 && gameSpeed < 20) {
      gameSpeed += 1;
      
      // Atualiza o intervalo do jogo com a nova velocidade
      if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, 1000 / gameSpeed);
      }
    }
    
    // Adiciona um efeito visual quando a cobra come a maçã
    drawAppleEatenEffect(x, y);
  }
  
  // Desenha a maçã com efeito de brilho
  const appleGradient = ctx.createRadialGradient(
    appleX * gridSize + gridSize/2, 
    appleY * gridSize + gridSize/2, 
    1,
    appleX * gridSize + gridSize/2, 
    appleY * gridSize + gridSize/2, 
    gridSize
  );
  appleGradient.addColorStop(0, "#EF4444"); // Vermelho
  appleGradient.addColorStop(1, "#991B1B"); // Vermelho escuro
  ctx.fillStyle = appleGradient;
  
  ctx.beginPath();
  ctx.arc(
    appleX * gridSize + gridSize/2,
    appleY * gridSize + gridSize/2,
    gridSize/2 - 1,
    0,
    Math.PI * 2
  );
  ctx.fill();
  
  // Adiciona um reflexo na maçã
  ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
  ctx.beginPath();
  ctx.arc(
    appleX * gridSize + gridSize/3,
    appleY * gridSize + gridSize/3,
    gridSize/6,
    0,
    Math.PI * 2
  );
  ctx.fill();
  
  // Desenha informações do jogo
  drawGameInfo();
}

// Desenha informações do jogo
function drawGameInfo() {
  if (!ctx) return;
  
  // Informações do jogo no canto superior esquerdo
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(10, 10, 120, 50);
  
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "12px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`PONTUAÇÃO: ${score.value}`, 20, 30);
  ctx.fillText(`RECORDE: ${highScore}`, 20, 50);
  
  // Mensagem de ajuda quando o jogo ainda não começou
  if (gameActive.value && !gameStarted && !gameOver) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Use as setas para iniciar", props.width / 2, props.height - 20);
  }
}

// Desenha a tela de game over
function drawGameOverScreen() {
  if (!ctx) return;
  
  // Fundo escuro semi-transparente
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, props.width, props.height);
  
  // Título Game Over
  ctx.fillStyle = "#EF4444";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", props.width / 2, props.height / 2 - 40);
  
  // Pontuação
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "20px Arial";
  ctx.fillText(`Pontuação: ${score.value}`, props.width / 2, props.height / 2);
  
  // Recorde
  ctx.fillStyle = "#F59E0B";
  ctx.fillText(`Recorde: ${highScore}`, props.width / 2, props.height / 2 + 30);
  
  // Instrução para reiniciar
  ctx.fillStyle = "#6EE7B7";
  ctx.font = "16px Arial";
  ctx.fillText("Clique para jogar novamente", props.width / 2, props.height / 2 + 70);
  
  // Adiciona um ouvinte de clique para reiniciar o jogo
  if (canvasRef.value) {
    // Remove qualquer ouvinte anterior
    canvasRef.value.removeEventListener('click', handleGameOverClick);
    // Adiciona novo ouvinte
    canvasRef.value.addEventListener('click', handleGameOverClick);
  }
}

// Manipulador de clique para tela de game over
function handleGameOverClick() {
  if (gameOver && canvasRef.value) {
    // Remove o ouvinte de clique
    canvasRef.value.removeEventListener('click', handleGameOverClick);
    
    // Reinicia o jogo
    gameOver = false;
    resetGame();
    
    // Reinicia a velocidade
    gameSpeed = props.speed;
    
    // Reinicia o intervalo do jogo
    if (gameInterval) {
      clearInterval(gameInterval);
      gameInterval = setInterval(gameLoop, 1000 / gameSpeed);
    }
  }
}

// Resetar o estado do jogo
function resetGame() {
  x = 10;
  y = 10;
  dx = 0;
  dy = 0;
  trail = [];
  tail = 5;
  score.value = 0;
  gameStarted = false;
  gameOver = false;
  
  // Adiciona a posição inicial à trilha para evitar colisão consigo mesmo no início
  for (let i = 0; i < tail; i++) {
    trail.push({x: x, y: y});
  }
  
  placeApple();
  
  // Notifica o componente pai sobre a pontuação inicial
  emit('score-change', score.value);
}

// Efeito visual quando a cobra come a maçã
function drawAppleEatenEffect(x, y) {
  const centerX = x * gridSize + gridSize/2;
  const centerY = y * gridSize + gridSize/2;
  
  // Círculo que expande
  let radius = 5;
  let opacity = 0.7;
  
  const expandAnimation = setInterval(() => {
    if (!ctx || !gameActive.value) {
      clearInterval(expandAnimation);
      return;
    }
    
    radius += 2;
    opacity -= 0.05;
    
    if (radius > 30 || opacity <= 0) {
      clearInterval(expandAnimation);
      return;
    }
    
    // Desenha o efeito apenas durante o próximo quadro
    const currentFillStyle = ctx.fillStyle;
    ctx.fillStyle = `rgba(239, 68, 68, ${opacity})`;
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = currentFillStyle;
  }, 30);
}

// Coloca a maçã em uma posição aleatória
function placeApple() {
  // Usar os valores corretos de tileCountX e tileCountY para colocar a maçã dentro do espaço jogável
  appleX = Math.floor(Math.random() * tileCountX);
  appleY = Math.floor(Math.random() * tileCountY);
  
  // Evita colocar a maçã sobre a cobra
  for (let i = 0; i < trail.length; i++) {
    if (appleX === trail[i].x && appleY === trail[i].y) {
      placeApple(); // Se estiver sobre a cobra, tenta de novo
      break;
    }
  }
}

// Manipula os eventos de teclado
function keyPush(evt) {
  // Se o jogo estiver em game over, ignorar comandos
  if (gameOver) return;
  
  // Previne o comportamento padrão para as teclas de seta
  if ([37, 38, 39, 40, 32].includes(evt.keyCode)) {
    evt.preventDefault();
  }
  
  // Controle de tempo para evitar múltiplas mudanças rápidas
  const now = Date.now();
  if (now - lastDirectionChange < 50) {
    return;
  }
  lastDirectionChange = now;
  
  // Movimento baseado nas teclas
  switch (evt.keyCode) {
    case 37: // Esquerda
      if (dx === 0) { // Evita movimento reverso direto
        dx = -1; dy = 0;
        gameStarted = true;
      }
      break;
    case 38: // Cima
      if (dy === 0) {
        dx = 0; dy = -1;
        gameStarted = true;
      }
      break;
    case 39: // Direita
      if (dx === 0) {
        dx = 1; dy = 0;
        gameStarted = true;
      }
      break;
    case 40: // Baixo
      if (dy === 0) {
        dx = 0; dy = 1;
        gameStarted = true;
      }
      break;
    case 32: // Espaço - pausa/reinicia
      if (gameOver) {
        gameOver = false;
        resetGame();
      }
      break;
  }
}

// Adicionar estas funções antes do defineExpose
function moveUp() {
  // Se o jogo estiver em game over, ignorar comandos
  if (gameOver) return;
  
  if (gameActive.value && dy !== 1) { // Evita movimento reverso direto
    const now = Date.now();
    if (now - lastDirectionChange < 50) {
      return;
    }
    lastDirectionChange = now;
    
    dx = 0;
    dy = -1;
    gameStarted = true;
  }
}

function moveDown() {
  // Se o jogo estiver em game over, ignorar comandos
  if (gameOver) return;
  
  if (gameActive.value && dy !== -1) {
    const now = Date.now();
    if (now - lastDirectionChange < 50) {
      return;
    }
    lastDirectionChange = now;
    
    dx = 0;
    dy = 1;
    gameStarted = true;
  }
}

function moveLeft() {
  // Se o jogo estiver em game over, ignorar comandos
  if (gameOver) return;
  
  if (gameActive.value && dx !== 1) {
    const now = Date.now();
    if (now - lastDirectionChange < 50) {
      return;
    }
    lastDirectionChange = now;
    
    dx = -1;
    dy = 0;
    gameStarted = true;
  }
}

function moveRight() {
  // Se o jogo estiver em game over, ignorar comandos
  if (gameOver) return;
  
  if (gameActive.value && dx !== -1) {
    const now = Date.now();
    if (now - lastDirectionChange < 50) {
      return;
    }
    lastDirectionChange = now;
    
    dx = 1;
    dy = 0;
    gameStarted = true;
  }
}

// Desenha a tela estática do jogo antes de começar o movimento
function drawStaticGameScreen() {
  // Desenha o fundo
  ctx.fillStyle = "#1F2937";
  ctx.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height);
  
  // Desenha a grade
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.1)';
  ctx.lineWidth = 0.5;
  
  // Desenha as linhas de grade usando os valores exatos de tileCountX e tileCountY
  for (let i = 0; i <= tileCountX * gridSize; i += gridSize) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, tileCountY * gridSize);
    ctx.stroke();
  }
  
  for (let i = 0; i <= tileCountY * gridSize; i += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(tileCountX * gridSize, i);
    ctx.stroke();
  }
  
  // Desenha a cobra inicial (sem movimento)
  ctx.fillStyle = "#8B5CF6";
  for (let i = 0; i < trail.length; i++) {
    ctx.fillRect(
      trail[i].x * gridSize + 1,
      trail[i].y * gridSize + 1,
      gridSize - 2,
      gridSize - 2
    );
  }
  
  // Desenha a maçã
  const appleGradient = ctx.createRadialGradient(
    appleX * gridSize + gridSize/2, 
    appleY * gridSize + gridSize/2, 
    1,
    appleX * gridSize + gridSize/2, 
    appleY * gridSize + gridSize/2, 
    gridSize
  );
  appleGradient.addColorStop(0, "#EF4444");
  appleGradient.addColorStop(1, "#991B1B");
  ctx.fillStyle = appleGradient;
  
  ctx.beginPath();
  ctx.arc(
    appleX * gridSize + gridSize/2,
    appleY * gridSize + gridSize/2,
    gridSize/2 - 1,
    0,
    Math.PI * 2
  );
  ctx.fill();
  
  // Mensagem informativa
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Use as setas para começar", props.width / 2, props.height - 20);
  
  // Desenha informações do jogo
  drawGameInfo();
}

// Modificar o defineExpose para incluir os novos métodos
defineExpose({
  startGame,
  stopGame,
  resetGame,
  moveUp,
  moveDown,
  moveLeft,
  moveRight
});
</script>

<template>
  <div class="snake-game-container">
    <canvas 
      ref="canvasRef"
      tabindex="0"
      class="border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none shadow-lg"
      :width="width"
      :height="height"
    ></canvas>
    
    <!-- <div class="game-instructions mt-3 text-center text-xs text-gray-500 dark:text-gray-400" v-if="!gameActive">
      <p>Clique no botão "JOGAR" no canvas para iniciar</p>
      <p>ou aguarde que o processamento da Aura Intelligence.</p>
    </div> -->
  </div>
</template> 