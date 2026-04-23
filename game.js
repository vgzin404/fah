// =========================================
//          DICIONÁRIO JAVASCRIPT
// =========================================
// const: Cria uma "caixa" (variável) que NUNCA PODE MUDAR o valor durante o programa. É excelente pra evitar bugs se sabemos que aquele dado é fixo.
// let: Cria uma variável que PODE TER O VALOR ALTERADO depois se precisarmos (exemplo: a pontuação do jogador).
// function: É um bloco de código. Ensinamos a ele a fazer uma sequência de coisas e damos um nome, para podermos chamar e rodar essa sequência a qualquer momento.
// document.getElementById(): O JavaScript procura no HTML um elemento que tenha o ID passado ali dentro, e o salva na nossa variável para podermos manipulá-lo.
// addEventListener(): É um "Ouvinte de Eventos". Nós colamos ele num botão e o JavaScript fica a vida toda escutando se o jogador vai "clicar" (click). Quando ocorre o clique, dispara a nossa função.
// setInterval: É um alarme infinito! Você diz: "Rode esse código a cada X milissegundos infinitamente, até eu mandar você parar".
// document.createElement(): O JavaScript cria Elementos HTML (como divs) do absoluto nada e as deixa guardadas na memória, até injetarmos elas na tela com o comando "appendChild".
// =========================================

// --- CONFIGURAÇÃO DA MÚSICA DE FUNDO ---
// Criamos um objeto de áudio do JavaScript apontando para o arquivo de música.
const bgMusic = new Audio('musica/musica.mp3');
// Definimos para que a música toque repetidamente (loop).
bgMusic.loop = true;

// --- ESTADO GLOBAL ---
// Objeto que guarda as informações do andamento do jogo no momento.
const state = {
    score: 0,          // Pontuação atual do jogador
    spawnTimer: null,  // Guarda o "relógio" (intervalo) que cria as bolhas, para podermos parar depois
    running: false,    // Indica se o jogo está rodando no momento (true) ou parado (false)
};

// --- CONFIGURAÇÕES DAS BOLHAS ---
// Variáveis que definem as regras visuais e de tempo das bolhas
const config = {
    minSize: 40,         // Tamanho mínimo da bolha em pixels
    maxSize: 100,        // Tamanho máximo da bolha em pixels
    minDuration: 5,      // Tempo mínimo (em segundos) que a bolha leva para subir a tela toda
    maxDuration: 12,     // Tempo máximo (em segundos) que a bolha leva para subir a tela toda
    spawnInterval: 900,  // Tempo (em milissegundos) de intervalo entre a criação de uma bolha e outra (900ms = 0.9s)
};

// --- CAPTURA DE ELEMENTOS DO HTML ---
// Aqui nós "buscamos" os elementos que criamos no HTML (usando o id deles) 
// para que possamos alterá-los ou adicionar eventos usando o JavaScript.
const telainicial = document.getElementById('tela-inicial');
const telajogo    = document.getElementById('tela-de-jogo');
const btnjogar    = document.getElementById('btn-jogar');
const btnmenu     = document.getElementById('btn-menu');
const scoreEl     = document.getElementById('score');
const arena       = document.getElementById('game-arena');

// --- SISTEMA DE NAVEGAÇÃO ENTRE TELAS ---
// Função responsável por esconder todas as telas e mostrar apenas a tela que passamos por parâmetro (id)
function showScreen(id) {
    // Esconde todas as telas primeiro
    document.querySelectorAll('.tela, #tela-inicial').forEach(s => {
        s.style.display = 'none';
        s.style.opacity = '0';
    });

    // Pega a tela alvo que queremos exibir
    const target = document.getElementById(id);
    target.style.display = 'flex'; // Exibe a tela usando Flexbox

    // O requestAnimationFrame ajuda a fazer a transição de opacidade de forma suave (efeito "fade")
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            target.style.opacity = '1';
        });
    });
}

// --- EVENTOS DE CLIQUE DOS BOTÕES ---

// Evento disparado quando o jogador clica no botão "Começar" (tela inicial)
btnjogar.addEventListener('click', () => {
    // Tenta iniciar a música caso ela ainda não esteja tocando e o volume não esteja zerado.
    // OBS: A política atual dos navegadores exige que o usuário interaja com a página antes de tocar áudio (autoplay block).
    if (bgMusic.paused && bgMusic.volume > 0 && !bgMusic.muted) {
        bgMusic.play().catch(() => console.log("O navegador bloqueou o autoplay."));
    }
    
    // Muda a tela visual do menu para a tela do jogo
    showScreen('tela-de-jogo');
    // Chama a função principal que dá vida ao jogo
    startGame();
});

// Evento disparado quando o jogador clica no botão "Menu" (tela de jogo)
btnmenu.addEventListener('click', () => {
    stopGame();                  // Para a criação de bolhas e o funcionamento do jogo
    showScreen('tela-inicial');  // Volta para a tela principal (menu)
    resetGame();                 // Zera a pontuação para a próxima partida
});

// --- FUNÇÕES DE CONTROLE DO JOGO ---

// Função que inicia o jogo de fato
function startGame() {
    state.running = true; // Avisa o sistema que o jogo está valendo
    clearArena();         // Limpa qualquer bolha que tenha ficado presa na tela
    spawnLoop();          // Começa o ciclo (loop) de criar bolhas infinitamente
}

// Função que interrompe o jogo
function stopGame() {
    state.running = false;            // Avisa o sistema que o jogo parou
    clearInterval(state.spawnTimer);  // Para o "relógio" que cria as bolhas automaticamente
    clearArena();                     // Limpa a tela para não ficarem bolhas paradas
}

// Função que zera a pontuação
function resetGame() {
    state.score = 0;              // Zera o valor no código interno
    scoreEl.textContent = '0';    // Zera o valor exibido na tela para o jogador
}

// Função para limpar a "arena" de jogo
function clearArena() {
    arena.innerHTML = ''; // Remove todo o conteúdo HTML (bolhas) de dentro da área do jogo
}

// --- CRIAÇÃO DAS BOLHAS ---

// Cria o ciclo que invoca novas bolhas de forma contínua
function spawnLoop() {
    spawnBubble(); // Cria a primeira bolha de imediato

    // setInterval executa um código a cada X milissegundos (configurado em spawnInterval)
    state.spawnTimer = setInterval(() => {
        // Se o jogo estiver rodando, continua criando bolhas
        if (state.running) spawnBubble();
    }, config.spawnInterval);
}

// Função responsável por criar uma bolha, dar o visual a ela e jogá-la na tela
function spawnBubble() {
    // Sorteia um tamanho aleatório e um tempo de duração aleatório para a bolha usando a função utilitária "rand"
    const size     = rand(config.minSize, config.maxSize);
    const duration = rand(config.minDuration, config.maxDuration);
    
    // Pega a largura atual da área de jogo e calcula uma posição inicial aleatória (em porcentagem) para a bolha no eixo X
    const arenaW   = arena.offsetWidth;
    const leftPct  = ((Math.random() * (arenaW - size)) / arenaW) * 100;

    // Cria a "tag" da bolha no JavaScript (uma div)
    const bubble = document.createElement('div');
    bubble.classList.add('bubble'); // Adiciona a classe CSS que dá a aparência redonda/bolha
    
    // Aplica o tamanho e a posição sorteada diretamente nos estilos da bolha
    bubble.style.width             = size + 'px';
    bubble.style.height            = size + 'px';
    bubble.style.left              = leftPct + '%';
    bubble.style.bottom            = `-${size}px`;   // Começa escondida um pouco abaixo da tela para dar o efeito que está subindo do chão
    bubble.style.animationDuration = duration + 's'; // Define se a bolha sobe muito rápido ou devagarzinho

    // Adiciona o evento de clique NA BOLHA: ou seja, se o jogador clicar, ela "estoura"
    bubble.addEventListener('click', (e) => {
        e.stopPropagation(); // Evita que o clique atravesse a bolha e clique em algo atrás dela
        popBubble(bubble);   // Chama a função que faz todo o processo de estourar
    });

    // Evento de otimização: Quando a animação CSS de subir acabar, remove a bolha do HTML para economizar memória
    bubble.addEventListener('animationend', () => bubble.remove());
    
    // Finalmente, injeta a bolha renderizada na área de jogo
    arena.appendChild(bubble);
}

// --- AÇÃO DE ESTOURAR A BOLHA ---

// Função chamada sempre que o jogador acerta o clique em uma bolha
function popBubble(bubble) {
    // Pega a posição exata (coordenadas reais na tela) da bolha no momento exato em que ela foi clicada.
    // Isso é muito importante porque a animação CSS de subir apenas move a bolha visualmente, 
    // então precisamos "salvar" onde ela estava para que a animação de estourar aconteça no lugar certo.
    const rect = bubble.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2; // Calcula o centro da bolha no eixo X (horizontal)
    const cy   = rect.top  + rect.height / 2; // Calcula o centro da bolha no eixo Y (vertical)

    // --- CORREÇÃO DE POSIÇÃO ---
    // Fixamos a bolha com a posição "top" e "left" da tela usando o 'rect' que pegamos.
    // Assim ela não "teleporta" lá para baixo (que era o local original do 'bottom') quando pararmos a animação.
    bubble.style.left      = rect.left + 'px';
    bubble.style.top       = rect.top + 'px';
    bubble.style.bottom    = 'auto'; // Desativamos o "bottom" antigo
    bubble.style.transform = 'none'; // Cancelamos as alterações antigas do transform

    // Congela e apaga a animação de subida contínua
    bubble.style.animation = 'none'; 
    // Adiciona a classe que roda a animação visual de "estouro" e que dá "scale()" na bolha
    bubble.classList.add('bubble-pop');

    // Assim que a animação rápida de "estouro" finalizar, a bolha é apagada do jogo
    bubble.addEventListener('animationend', () => bubble.remove(), { once: true });

    // Soma 1 na pontuação interna do jogo
    state.score++;
    scoreEl.textContent = state.score; // Atualiza o texto da pontuação no HTML em tempo real
    animateScore(); // Faz o texto da pontuação dar um pulinho chamativo (feedback visual para o jogador)

    // Cria e exibe um pequeno texto flutuante "+1" subindo no exato local do clique
    spawnPopText(cx, cy);
}

// --- EFEITOS VISUAIS EXTRAS ---

// Função que cria o efeito de "pulo" na pontuação total lá no menu superior
function animateScore() {
    scoreEl.classList.remove('pop-anim'); // Remove a animação, caso ela ainda esteja rodando
    void scoreEl.offsetWidth;             // "Truque" ou "Hack" do JavaScript para forçar o navegador a reiniciar e reaplicar a animação CSS imediatamente
    scoreEl.classList.add('pop-anim');    // Aplica a classe de animação de volta
    
    // Quando a transição de pulo terminar, remove a classe para que ela possa ser aplicada de novo no futuro
    scoreEl.addEventListener('transitionend', () => {
        scoreEl.classList.remove('pop-anim');
    }, { once: true });
}

// Função que cria um textinho "+1" que flutua brevemente de onde a bolha estourou e depois some
function spawnPopText(cx, cy) {
    const t = document.createElement('div');
    t.classList.add('pop-text'); // Classe CSS que estiliza o número
    t.textContent    = '+1';
    t.style.left     = (cx - 16) + 'px'; // Centraliza o texto baseado nas coordenadas X pegas do clique
    t.style.top      = (cy - 16) + 'px'; // Centraliza o texto baseado nas coordenadas Y pegas do clique
    t.style.position = 'fixed';          // Usa position fixed para flutuar acima de qualquer coisa
    
    document.body.appendChild(t); // Joga no corpo da página HTML
    
    // Assim que a animação de subir e sumir terminar (no CSS), remove esse texto da memória do navegador
    t.addEventListener('animationend', () => t.remove());
}

// --- FUNÇÕES AUXILIARES ---

// Função utilitária (ajudante) que gera um número aleatório (decimal) entre um valor mínimo e um máximo
// É muito usada para garantir que cada bolha nasça diferente da outra (tamanho e velocidade).
function rand(min, max) {
    return Math.random() * (max - min) + min;
}

// --- CONTROLE DE VOLUME DA MÚSICA ---

// Pegamos os elementos do HTML relacionados ao áudio para interagir com eles
const volumeSlider = document.getElementById('volume-slider');
const iconeSom     = document.getElementById('icone-som');
const iconeMudo    = document.getElementById('icone-mudo');
const btnIconeMute = document.getElementById('btn-icone-mute');

// Variável para lembrar qual era o volume antes de o jogador clicar no botão de mutar
let volumeAntesDoMute = 1;

// --- RECUPERANDO VOLUME SALVO ---
// localStorage é a memória do navegador. Tentamos buscar se já existe um 'bubbleScoreVolume' salvo lá.
const volumeSalvo = localStorage.getItem('bubbleScoreVolume');

// Se tiver algo salvo, nós aplicamos esse volume na música e na barrinha logo de cara!
if (volumeSalvo !== null) {
    let vol = parseFloat(volumeSalvo);
    bgMusic.volume = vol;
    volumeSlider.value = vol;
    
    // Se o volume salvo for 0, garantimos que fica mutado
    if (vol == 0) {
        bgMusic.muted = true;
    } else {
        bgMusic.muted = false;
    }
    
    volumeAntesDoMute = vol > 0 ? vol : 1;
    atualizarIconeVolume(vol);
} else {
    // Se for a primeira vez no site, garante que o áudio pega o valor inicial do HTML (100%)
    bgMusic.volume = volumeSlider.value;
    bgMusic.muted = false;
    atualizarIconeVolume(bgMusic.volume);
}

// (Removido o hack de autoplay automático a pedido para manter o comportamento padrão e seguro dos navegadores. O áudio só vai iniciar quando o usuário clicar no botão 'Começar')

// Função utilitária (ajudante) que apenas troca as imagens dependendo do volume atual
function atualizarIconeVolume(vol) {
    if (vol == 0 || bgMusic.muted) {
        iconeSom.style.display  = 'none';
        iconeMudo.style.display = 'inline-block';
    } else {
        iconeSom.style.display  = 'inline-block';
        iconeMudo.style.display = 'none';
    }
}

// --- EVENTO DE ARRASTAR O SLIDER ---
// Adicionamos um evento que "escuta" todas as vezes que o jogador arrastar o slider
volumeSlider.addEventListener('input', (event) => {
    const volumeAtual = event.target.value; // O valor vai de 0 a 1
    
    // Define o volume real da música
    bgMusic.volume = volumeAtual;
    
    // Salva essa nova preferência do jogador na memória do navegador para a próxima vez
    localStorage.setItem('bubbleScoreVolume', volumeAtual);

    if (volumeAtual == 0) {
        bgMusic.muted = true; // Muta completamente por segurança
    } else {
        bgMusic.muted = false;
        // Salva esse volume pra caso o cara clique no ícone de mutar depois
        volumeAntesDoMute = volumeAtual; 
        
        // Tenta dar play caso estivesse pausada
        if (bgMusic.paused) {
            bgMusic.play().catch(() => console.log("Aguardando interação."));
        }
    }
    
    // Atualiza o desenho do ícone (som ou mudo)
    atualizarIconeVolume(volumeAtual);
});

// --- EVENTO DE CLIQUE NO ÍCONE (MUTAR/DESMUTAR RÁPIDO) ---
btnIconeMute.addEventListener('click', () => {
    // Se está mudo atualmente, significa que ele quer voltar a ouvir som
    if (bgMusic.volume == 0 || bgMusic.muted) {
        bgMusic.muted = false;
        
        // Puxamos aquele último volume que o cara tava ouvindo antes de mutar, ou 50% como segurança
        let volRestaurado = volumeAntesDoMute > 0 ? volumeAntesDoMute : 0.5;
        
        // Aplicamos o volume restaurado na música e na barrinha
        volumeSlider.value = volRestaurado;
        bgMusic.volume = volRestaurado;
        
        // Salvamos no localStorage
        localStorage.setItem('bubbleScoreVolume', volRestaurado);
        atualizarIconeVolume(volRestaurado);
        
        // Toca a música se tava pausada
        if (bgMusic.paused) {
            bgMusic.play().catch(() => {});
        }
    } else {
        // Se tem som tocando, ele quer mutar rápido
        // Primeiro salvamos o volume atual pra ele não perder a configuração
        volumeAntesDoMute = bgMusic.volume;
        
        // Zeramos a música e a barrinha visualmente
        volumeSlider.value = 0;
        bgMusic.volume = 0;
        bgMusic.muted = true;
        
        // Salvamos no localStorage que tá zerado
        localStorage.setItem('bubbleScoreVolume', 0);
        atualizarIconeVolume(0);
    }
});
