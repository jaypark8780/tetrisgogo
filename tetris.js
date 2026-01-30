const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas.getContext('2d');

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 24;
const COLORS = [
    '#000000',
    '#00F0F0',
    '#0000F0',
    '#F0A000',
    '#F0F000',
    '#00F000',
    '#A000F0',
    '#F00000'
];

const SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[1, 1, 0], [0, 1, 1]],
    [[0, 1, 1], [1, 1, 0]]
];

const translations = {
    ko: {
        title: '테트리스고고',
        gameTitle: '테트리스고고',
        score: '점수',
        level: '레벨',
        lines: '라인',
        nextBlock: '다음 블록',
        controlsTitle: '조작법:',
        moveLeft: '← → : 좌우 이동',
        moveDown: '↓ : 빠른 낙하',
        rotate: '↑ : 회전',
        hardDrop: '스페이스 : 즉시 낙하',
        pause: 'P : 일시정지',
        startGame: '게임 시작',
        stopGame: '게임 종료',
        gameOver: '게임 오버',
        finalScore: '최종 점수',
        restart: '다시 시작'
    },
    en: {
        title: 'TETRISGOGO',
        gameTitle: 'TETRISGOGO',
        score: 'Score',
        level: 'Level',
        lines: 'Lines',
        nextBlock: 'Next Block',
        controlsTitle: 'Controls:',
        moveLeft: '← → : Move Left/Right',
        moveDown: '↓ : Soft Drop',
        rotate: '↑ : Rotate',
        hardDrop: 'Space : Hard Drop',
        pause: 'P : Pause',
        startGame: 'Start Game',
        stopGame: 'Stop Game',
        gameOver: 'Game Over',
        finalScore: 'Final Score',
        restart: 'Restart'
    },
    ja: {
        title: 'テトリスゴーゴー',
        gameTitle: 'テトリスゴーゴー',
        score: 'スコア',
        level: 'レベル',
        lines: 'ライン',
        nextBlock: '次のブロック',
        controlsTitle: '操作方法:',
        moveLeft: '← → : 左右移動',
        moveDown: '↓ : 高速落下',
        rotate: '↑ : 回転',
        hardDrop: 'スペース : 即座に落下',
        pause: 'P : 一時停止',
        startGame: 'ゲーム開始',
        stopGame: 'ゲーム終了',
        gameOver: 'ゲームオーバー',
        finalScore: '最終スコア',
        restart: '再スタート'
    },
    zh: {
        title: '俄罗斯方块GOGO',
        gameTitle: '俄罗斯方块GOGO',
        score: '分数',
        level: '等级',
        lines: '行数',
        nextBlock: '下一个方块',
        controlsTitle: '操作说明:',
        moveLeft: '← → : 左右移动',
        moveDown: '↓ : 快速下落',
        rotate: '↑ : 旋转',
        hardDrop: '空格 : 立即下落',
        pause: 'P : 暂停',
        startGame: '开始游戏',
        stopGame: '结束游戏',
        gameOver: '游戏结束',
        finalScore: '最终分数',
        restart: '重新开始'
    },
    es: {
        title: 'TETRISGOGO',
        gameTitle: 'TETRISGOGO',
        score: 'Puntuación',
        level: 'Nivel',
        lines: 'Líneas',
        nextBlock: 'Siguiente Bloque',
        controlsTitle: 'Controles:',
        moveLeft: '← → : Mover Izq/Der',
        moveDown: '↓ : Caída Rápida',
        rotate: '↑ : Rotar',
        hardDrop: 'Espacio : Caída Inmediata',
        pause: 'P : Pausa',
        startGame: 'Iniciar Juego',
        stopGame: 'Detener Juego',
        gameOver: 'Fin del Juego',
        finalScore: 'Puntuación Final',
        restart: 'Reiniciar'
    }
};

let currentLang = 'en';

function detectBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    const langCode = browserLang.split('-')[0];
    
    if (translations[langCode]) {
        return langCode;
    }
    return 'en';
}

function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('tetrisLang', lang);
    
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-lang="${lang}"]`).classList.add('active');
}

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(frequency, duration, type = 'sine') {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playMoveSound() {
    playSound(200, 0.05);
}

function playRotateSound() {
    playSound(300, 0.08);
}

function playDropSound() {
    playSound(150, 0.1);
}

function playLineSound() {
    playSound(400, 0.15);
    setTimeout(() => playSound(500, 0.15), 50);
}

function playGameOverSound() {
    playSound(200, 0.2);
    setTimeout(() => playSound(150, 0.2), 100);
    setTimeout(() => playSound(100, 0.3), 200);
}

let board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
let score = 0;
let level = 1;
let lines = 0;
let gameRunning = false;
let gamePaused = false;
let currentPiece = null;
let nextPiece = null;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;

function createPiece() {
    const shapeIndex = Math.floor(Math.random() * SHAPES.length);
    return {
        shape: SHAPES[shapeIndex],
        color: shapeIndex + 1,
        x: Math.floor(COLS / 2) - Math.floor(SHAPES[shapeIndex][0].length / 2),
        y: 0
    };
}

function drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
    ctx.fillStyle = COLORS[color];
    ctx.fillRect(x * size, y * size, size, size);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.strokeRect(x * size, y * size, size, size);
}

function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                drawBlock(ctx, x, y, board[y][x]);
            }
        }
    }
}

function drawPiece(piece) {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                drawBlock(ctx, piece.x + x, piece.y + y, piece.color);
            }
        });
    });
}

function drawNextPiece() {
    nextCtx.fillStyle = '#000';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    if (nextPiece) {
        const offsetX = (4 - nextPiece.shape[0].length) / 2;
        const offsetY = (4 - nextPiece.shape.length) / 2;
        nextPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    drawBlock(nextCtx, offsetX + x, offsetY + y, nextPiece.color, 20);
                }
            });
        });
    }
}

function collision(piece, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const newX = piece.x + x + offsetX;
                const newY = piece.y + y + offsetY;
                
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }
                
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

function merge() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const boardY = currentPiece.y + y;
                const boardX = currentPiece.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentPiece.color;
                }
            }
        });
    });
}

function rotate(piece) {
    const rotated = piece.shape[0].map((_, i) =>
        piece.shape.map(row => row[i]).reverse()
    );
    
    const previousShape = piece.shape;
    piece.shape = rotated;
    
    if (collision(piece)) {
        piece.shape = previousShape;
    } else {
        playRotateSound();
    }
}

function clearLines() {
    let linesCleared = 0;
    
    for (let y = ROWS - 1; y >= 0; y--) {
        if (board[y].every(cell => cell !== 0)) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            linesCleared++;
            y++;
        }
    }
    
    if (linesCleared > 0) {
        lines += linesCleared;
        score += [0, 100, 300, 500, 800][linesCleared] * level;
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 50);
        updateScore();
        playLineSound();
    }
}

function drop() {
    if (!collision(currentPiece, 0, 1)) {
        currentPiece.y++;
    } else {
        merge();
        playDropSound();
        clearLines();
        currentPiece = nextPiece;
        nextPiece = createPiece();
        drawNextPiece();
        
        if (collision(currentPiece)) {
            gameOver();
        }
    }
}

function hardDrop() {
    while (!collision(currentPiece, 0, 1)) {
        currentPiece.y++;
    }
    drop();
}

function move(dir) {
    if (!collision(currentPiece, dir, 0)) {
        currentPiece.x += dir;
        playMoveSound();
    }
}

function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('lines').textContent = lines;
}

function gameOver() {
    gameRunning = false;
    playGameOverSound();
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverModal').classList.add('show');
    document.getElementById('startBtn').style.display = 'block';
    document.getElementById('stopBtn').style.display = 'none';
}

function update(time = 0) {
    if (!gameRunning || gamePaused) {
        if (gameRunning) {
            requestAnimationFrame(update);
        }
        return;
    }
    
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    
    if (dropCounter > dropInterval) {
        drop();
        dropCounter = 0;
    }
    
    drawBoard();
    drawPiece(currentPiece);
    
    requestAnimationFrame(update);
}

function startGame() {
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    score = 0;
    level = 1;
    lines = 0;
    dropInterval = 1000;
    updateScore();
    
    currentPiece = createPiece();
    nextPiece = createPiece();
    drawNextPiece();
    
    gameRunning = true;
    gamePaused = false;
    lastTime = 0;
    dropCounter = 0;
    
    document.getElementById('gameOverModal').classList.remove('show');
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'block';
    
    requestAnimationFrame(update);
}

function stopGame() {
    gameRunning = false;
    gamePaused = false;
    document.getElementById('startBtn').style.display = 'block';
    document.getElementById('stopBtn').style.display = 'none';
    drawBoard();
}

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('stopBtn').addEventListener('click', stopGame);
document.getElementById('restartBtn').addEventListener('click', startGame);

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang'));
    });
});

document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) {
        if (e.key === 'p' || e.key === 'P') {
            if (gameRunning) {
                gamePaused = !gamePaused;
                if (!gamePaused) {
                    lastTime = 0;
                    dropCounter = 0;
                    requestAnimationFrame(update);
                }
            }
        }
        return;
    }
    
    switch (e.key) {
        case 'ArrowLeft':
            move(-1);
            break;
        case 'ArrowRight':
            move(1);
            break;
        case 'ArrowDown':
            drop();
            dropCounter = 0;
            break;
        case 'ArrowUp':
            rotate(currentPiece);
            break;
        case ' ':
            hardDrop();
            break;
        case 'p':
        case 'P':
            gamePaused = true;
            break;
    }
    
    e.preventDefault();
});

const savedLang = localStorage.getItem('tetrisLang');
const initialLang = savedLang || detectBrowserLanguage();
setLanguage(initialLang);

drawBoard();
drawNextPiece();
