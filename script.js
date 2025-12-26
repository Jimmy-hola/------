// --- 1. 遊戲設定與變數 ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 高DPI渲染設置
const dpr = window.devicePixelRatio || 1;
canvas.width = 1200 * dpr;
canvas.height = 600 * dpr;
canvas.style.width = '1200px';
canvas.style.height = '600px';
ctx.scale(dpr, dpr);


// 圖片資源載入
const playerImg = new Image();
playerImg.src = 'images/main_vo2.png';

// 地面障礙物圖片
const obstacle1Img = new Image();
obstacle1Img.src = 'images/obstacle1.png';

const obstacle2Img = new Image();
obstacle2Img.src = 'images/obstacle2.png';

const obstacle3Img = new Image();
obstacle3Img.src = 'images/obstacle3.png';

// 障礙物圖片陣列，方便隨機選擇
const obstacleImages = [obstacle1Img, obstacle2Img, obstacle3Img];

// 障礙物圖片比例（寬/高 = 3041/4055 ≈ 0.75）
const OBSTACLE_RATIO = 0.75;

// 天空障礙物圖片
const skyObstacle1Img = new Image();
skyObstacle1Img.src = 'images/sky_o.png';

const skyObstacle2Img = new Image();
skyObstacle2Img.src = 'images/sky_o2.png';

const skyObstacle3Img = new Image();
skyObstacle3Img.src = 'images/sky_o3.png';

const skyObstacle4Img = new Image();
skyObstacle4Img.src = 'images/sky_o4.png';

// 天空障礙物圖片陣列
const skyObstacleImages = [skyObstacle1Img, skyObstacle2Img, skyObstacle3Img, skyObstacle4Img];

// 天空障礙物圖片比例（寬/高）
const SKY_OBSTACLE_RATIOS = [
    3041 / 4055,  // sky_o: ≈ 0.75
    3024 / 4032,  // sky_o2: ≈ 0.75
    4055 / 3041,  // sky_o3: ≈ 1.33
    3041 / 4055   // sky_o4: ≈ 0.75
];

// 圖片載入完成標記
let imagesLoaded = false;
let obstacleImagesLoaded = 0;
let skyObstacleImagesLoaded = 0;

playerImg.onload = function() {
    checkAllImagesLoaded();
};

// 追蹤障礙物圖片載入進度
obstacle1Img.onload = () => { 
    obstacleImagesLoaded++;
    checkAllImagesLoaded();
};
obstacle2Img.onload = () => { 
    obstacleImagesLoaded++;
    checkAllImagesLoaded();
};
obstacle3Img.onload = () => { 
    obstacleImagesLoaded++;
    checkAllImagesLoaded();
};

// 追蹤天空障礙物圖片載入進度
skyObstacle1Img.onload = () => {
    skyObstacleImagesLoaded++;
    checkAllImagesLoaded();
};
skyObstacle2Img.onload = () => {
    skyObstacleImagesLoaded++;
    checkAllImagesLoaded();
};
skyObstacle3Img.onload = () => {
    skyObstacleImagesLoaded++;
    checkAllImagesLoaded();
};
skyObstacle4Img.onload = () => {
    skyObstacleImagesLoaded++;
    checkAllImagesLoaded();
};

// 新增：檢查所有圖片是否載入完成
function checkAllImagesLoaded() {
    if (obstacleImagesLoaded === 3 && skyObstacleImagesLoaded === 4) {
        imagesLoaded = true;
        console.log('所有圖片載入完成！');
    }
}


// 實體道具清單 (請在這裡修改你的懲罰道具)
let punishmentItems = [
    "九命怪貓🐱",
    "聖誕襪襪",
    "ㄋㄟㄋㄟ！",
    "九尾妖狐🦊",
    "屁眼派對",
];

// 遊戲狀態 Enum
const STATE = {
    START: 0,
    PLAYING: 1,
    GAME_OVER: 2,
    ROULETTE: 3,
    WIN: 4
};

// 模式 Enum
const MODE = {
    HEAVEN: 'heaven',       // 初始天堂
    HELL: 'hell',           // 地獄懲罰
    HEAVEN_BUFF: 'buff'     // 復活天堂
};

let gameState = STATE.START;
let currentMode = MODE.HEAVEN;

let score = 0;
let punishmentPoints = 0;
let shield = 0;
let gameSpeed = 0;
let baseSpeed = 0; // 新增：記錄基礎速度
let animationFrameId;

// 遊戲參數
const HEAVEN_SPEED = 5;        // 天堂速度
const HELL_SPEED = 4;          // 地獄速度 (比天堂慢 20%)
const HEAVEN_GOAL = 2000;      // 天堂通關分數
const HELL_GOAL = 3000;        // 地獄通關分數
const PUNISH_LIMIT = 10;       // 觸發地獄的點數
const BUFF_SHIELD_COUNT = 5;   // 防護罩次數
const SPEED_INCREASE_RATE = 0.05; // 速度增長率 5%
const SPEED_INCREASE_INTERVAL = 100; // 每100分提升一次速度
const GRAVITY = 0.8; // 基礎重力
const HELL_GRAVITY_MULTIPLIER = 0.72; // 地獄模式重力降低28% (0.8 * 0.9)
const HEAVEN_GRAVITY_MULTIPLIER = 0.95; // 天堂模式重力降低5%

// 角色物件
let player = {
    x: 75,
    y: 390,
    w: 90,     // 修改：120 → 90（保持圖片原始比例）
    h: 120,    // 維持不變
    originalH: 120,
    secondH: 60,
    dy: 0,
    jumpForce: 17.82,  // 減少17.5% (21.6 * 0.825)
    originalY: 390,
    grounded: true,
    isSecondCharacter: false,
    color: '#333',
    invincible: false,
    invincibleTimer: 0
};

// 障礙物管理
let obstacles = [];
let frameCount = 0;

// 鍵盤狀態追蹤
let keys = {
    down: false
};

// --- 2. 核心功能 ---

function initGame() {
    score = 0;
    punishmentPoints = 0;
    currentMode = MODE.HEAVEN;
    shield = 0;
    obstacles = [];
    player.y = player.originalY;
    player.dy = 0;
    player.h = player.originalH;
    player.isSecondCharacter = false;
    updateUI();
    showOverlay("怪獸PY號的奇妙旅程！", "準備好了嗎?<br>只有通關，才能獲得禮物歐🤩", "開始挑戰");
}

function startGame() {
    document.getElementById('overlay').classList.add('hidden');
    document.getElementById('rouletteContainer').style.display = 'none';
    
    // 重置局內狀態 (不是重置整個遊戲)
    obstacles = [];
    score = 0; 
    player.y = player.originalY;
    player.dy = 0;
    player.h = player.originalH;
    player.isSecondCharacter = false;
    frameCount = 0;
    
    // 設定速度
    if (currentMode === MODE.HELL) {
        baseSpeed = HELL_SPEED;
        gameSpeed = HELL_SPEED;
        player.color = '#d32f2f'; // 地獄紅色
        document.body.style.backgroundColor = '#3e2723'; // 背景變暗
    } else if (currentMode === MODE.HEAVEN_BUFF) {
        baseSpeed = HEAVEN_SPEED;
        gameSpeed = HEAVEN_SPEED;
        player.color = '#ffd700'; // 金色
        document.body.style.backgroundColor = '#e3f2fd'; // 背景亮藍
    } else {
        baseSpeed = HEAVEN_SPEED;
        gameSpeed = HEAVEN_SPEED;
        player.color = '#333';
        document.body.style.backgroundColor = '#222';
    }

    gameState = STATE.PLAYING;
    updateUI();
    gameLoop();
}

function gameLoop() {
    if (gameState !== STATE.PLAYING) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 更新邏輯
    updatePlayer();
    updateObstacles();
    updateScore();

    // 繪製
    drawPlayer();
    drawObstacles();
    drawFloor();

    animationFrameId = requestAnimationFrame(gameLoop);
}

function updatePlayer() {
    // 處理角色切換
    if (keys.down) {
        if (!player.isSecondCharacter) {
            player.isSecondCharacter = true;
            player.h = player.secondH;
            // 調整Y位置使角色從底部切換
            if (player.grounded) {
                player.y = player.originalY + (player.originalH - player.secondH);
            }
        }
    } else {
        if (player.isSecondCharacter) {
            player.isSecondCharacter = false;
            player.h = player.originalH;
            // 恢復第一主角的位置
            if (player.grounded) {
                player.y = player.originalY;
            }
        }
    }

    // 跳躍物理
    if (player.y < player.originalY || player.dy < 0) {
        player.y += player.dy;
        // 根據模式應用不同的重力
        const currentGravity = (currentMode === MODE.HELL) 
            ? GRAVITY * HELL_GRAVITY_MULTIPLIER 
            : GRAVITY * HEAVEN_GRAVITY_MULTIPLIER;
        player.dy += currentGravity;
    } else {
        // 根據當前角色調整落地位置
        if (player.isSecondCharacter) {
            player.y = player.originalY + (player.originalH - player.secondH);
        } else {
            player.y = player.originalY;
        }
        player.dy = 0;
        player.grounded = true;
    }

    // 防護罩無敵閃爍計時
    if (player.invincible) {
        player.invincibleTimer--;
        if (player.invincibleTimer <= 0) {
            player.invincible = false;
        }
    }
}

function jump() {
    if (player.grounded) {
        player.dy = -player.jumpForce;
        player.grounded = false;
    }
}

function updateObstacles() {
    frameCount++;
    
        // 隨機生成障礙物 (地獄模式間隔大一點)
    let spawnRate = (currentMode === MODE.HELL) ? 96 : 72;
    
    if (frameCount % spawnRate === 0 || Math.random() < 0.003) {
        // 計算目標分數的1/4和1/2
        let target = (currentMode === MODE.HELL) ? HELL_GOAL : HEAVEN_GOAL;
        let oneQuarterTarget = target / 4;
        let halfTarget = target / 2;
        
        // 只有在分數達到1/4後才會出現天空障礙物
        let canSpawnSkyObstacle = score >= oneQuarterTarget;
        
        // 動態調整天空障礙物出現機率
        // 1/4 ~ 1/2 之間：50%機率
        // 1/2 之後：75%機率
        let skyObstacleProbability = (score >= halfTarget) ? 0.75 : 0.5;
        let isAirObstacle = canSpawnSkyObstacle && Math.random() < skyObstacleProbability;
                    
        if (isAirObstacle) {
            // 天空障礙物：不受間隔限制，直接生成
            let height = 100;
            // 隨機選擇一張天空障礙物圖片
            let randomIndex = Math.floor(Math.random() * skyObstacleImages.length);
            let randomSkyImg = skyObstacleImages[randomIndex];
            let width = height * SKY_OBSTACLE_RATIOS[randomIndex];
            
            let lowestY = player.originalY + (player.originalH - player.secondH) - height;
            let yPos = lowestY;
            
            obstacles.push({
                x: canvas.width / dpr,
                y: yPos,
                w: width,
                h: height,
                type: 'air',
                img: randomSkyImg,
                speedMultiplier: 2,
                rotation: 0,
                rotationSpeed: 0.05,
                color: (currentMode === MODE.HELL) ? '#8b0000' : '#ff6b6b'
            });
        } else {
            // 地面障礙物：需要檢查間隔限制
            let minSpacing = (currentMode === MODE.HELL) ? 280 : 304;
            
            // 只有在沒有障礙物，或最後一個障礙物是地面障礙物且距離足夠時才生成
            let lastGroundObstacle = null;
            for (let i = obstacles.length - 1; i >= 0; i--) {
                if (obstacles[i].type === 'ground') {
                    lastGroundObstacle = obstacles[i];
                    break;
                }
            }
            
            let canSpawnGround = !lastGroundObstacle || (canvas.width / dpr) - lastGroundObstacle.x > minSpacing;
            
            if (canSpawnGround) {
                // 高度介於 120-160，隨機選擇
                let height = Math.random() > 0.5 ? 120 : 160;
                let width = height * OBSTACLE_RATIO;
                let yPos = player.originalY + 120 - height;
                
                // 隨機選擇一張障礙物圖片
                let randomObstacleImg = obstacleImages[Math.floor(Math.random() * obstacleImages.length)];
                
                obstacles.push({
                    x: canvas.width / dpr,
                    y: yPos,
                    w: width,
                    h: height,
                    type: 'ground',
                    img: randomObstacleImg,
                    speedMultiplier: 1,
                    color: (currentMode === MODE.HELL) ? '#000' : '#555'
                });
            }
        }
    }

    for (let i = 0; i < obstacles.length; i++) {
        let obs = obstacles[i];
        // 根據障礙物類型應用速度倍率
        let speed = gameSpeed * (obs.speedMultiplier || 1);
        obs.x -= speed;

        // 更新天空障礙物的旋轉
        if (obs.type === 'air') {
            obs.rotation += obs.rotationSpeed;
        }

        // 碰撞檢測
        if (
            player.x < obs.x + obs.w &&
            player.x + player.w > obs.x &&
            player.y < obs.y + obs.h &&
            player.y + player.h > obs.y
        ) {
            // 檢查是否能安全通過
            let canPass = false;
            
            if (obs.type === 'air') {
                // 空中障礙物：只有第二主角才能通過
                canPass = player.isSecondCharacter;
            } else if (obs.type === 'ground') {
                // 地面障礙物：只有跳起來才能通過（不在地面上）
                canPass = !player.grounded;
            }
            
            if (!canPass) {
                handleCollision(i); // 傳入 index 以便移除
                return; // 碰撞後停止本幀邏輯
            }
        }
    }

    // 移除超出畫面的障礙物
    obstacles = obstacles.filter(obs => obs.x + obs.w > 0);
}

function handleCollision(obsIndex) {
    // 1. 如果有防護罩 (BUFF 模式)
    if (currentMode === MODE.HEAVEN_BUFF && shield > 0 && !player.invincible) {
        shield--;
        player.invincible = true;
        player.invincibleTimer = 60; // 無敵 60 幀
        obstacles.splice(obsIndex, 1); // 撞碎障礙物
        updateUI();
        return; // 遊戲繼續
    }

    // 2. 一般死亡邏輯
    gameState = STATE.GAME_OVER;
    cancelAnimationFrame(animationFrameId);

    if (currentMode === MODE.HEAVEN) {
        // 天堂模式失敗
        punishmentPoints++;
        if (punishmentPoints >= PUNISH_LIMIT) {
            // 觸發地獄模式
            currentMode = MODE.HELL;
            showOverlay("😈 墮入地獄", "懲罰點數已滿 10 點!<br>接下來每次失敗都要接受懲罰轉盤...", "進入地獄模式");
        } else {
            showOverlay("🥹真可憐🥹", `回到起點重新開始。<br>累積懲罰點數: ${punishmentPoints}/${PUNISH_LIMIT}`, "再試一次");
        }
    } 
    else if (currentMode === MODE.HELL) {
        // 地獄模式失敗 -> 轉盤
        gameState = STATE.ROULETTE;
        runRoulette();
    } 
    else if (currentMode === MODE.HEAVEN_BUFF) {
         // Buff 模式盾牌用光後失敗
         punishmentPoints++; // 還是會加懲罰,但不重要了
         showOverlay("💥 護盾耗盡", "雖然有防護罩還是失敗了?<br>再試一次吧!", "復活再戰");
    }
    updateUI();
}

function updateScore() {
    score++;
    
    // 每達到一定分數，提升速度5%
    if (score % SPEED_INCREASE_INTERVAL === 0) {
        gameSpeed = baseSpeed * (1 + (Math.floor(score / SPEED_INCREASE_INTERVAL) * SPEED_INCREASE_RATE));
    }
    
    updateUI();

    // 檢查通關條件
    let target = (currentMode === MODE.HELL) ? HELL_GOAL : HEAVEN_GOAL;
    
    if (score >= target) {
        gameState = STATE.WIN;
        cancelAnimationFrame(animationFrameId);
        
        if (currentMode === MODE.HEAVEN || currentMode === MODE.HEAVEN_BUFF) {
            // 真正通關
            showOverlay("🤪🤪 恭喜通關🤪🤪 ", "怪獸PY號的大冒險結束了!", "獲得天堂禮物！");
        } else if (currentMode === MODE.HELL) {
            // 地獄脫出 -> 進階天堂
            currentMode = MODE.HEAVEN_BUFF;
            shield = BUFF_SHIELD_COUNT;
            showOverlay("✨ 贖罪完成 ✨", "恭喜你成功逃離地獄並獲得地獄禮物!<br>【防護罩】(可抵擋5次傷害)", "進入天堂模式");
        }
    }
}

// --- 3. 轉盤與 UI 邏輯 ---

function runRoulette() {
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('overlayTitle').innerText = "懲罰轉盤";
    document.getElementById('overlayMessage').innerHTML = ""; // 清空文字
    document.getElementById('actionBtn').style.display = 'none'; // 先隱藏按鈕
    document.getElementById('rouletteContainer').style.display = 'block';
    
    const resultDiv = document.getElementById('rouletteResult');
    let counter = 0;
    let speed = 50;
    
    // 轉動動畫
    let spinInterval = setInterval(() => {
        let randomItem = punishmentItems[Math.floor(Math.random() * punishmentItems.length)];
        resultDiv.innerText = randomItem;
        counter++;
        
        if (counter > 20) { // 轉20次後停下
            clearInterval(spinInterval);
            finalizeRoulette();
        }
    }, speed);
}

function finalizeRoulette() {
    // 選出道具
    let finalIndex = Math.floor(Math.random() * punishmentItems.length);
    let finalItem = punishmentItems[finalIndex];
    
    // 顯示結果
    document.getElementById('rouletteResult').innerText = finalItem;
    document.getElementById('overlayMessage').innerHTML = `請穿戴/執行道具:<br><b style="color:red; font-size:24px;">${finalItem}</b>`;
    document.getElementById('actionBtn').innerText = "我做好了,繼續遊戲";
    document.getElementById('actionBtn').style.display = 'inline-block';
    
    // 移除該道具 (不重複)
    punishmentItems.splice(finalIndex, 1);

    // 檢查是否道具被抽光 (通關條件 B)
    if (punishmentItems.length === 0) {
        document.getElementById('actionBtn').onclick = () => {
            currentMode = MODE.HEAVEN_BUFF;
            shield = BUFF_SHIELD_COUNT;
            showOverlay("✨ 道具全清 ✨", "太厲害了🥹🥹妳竟然把所有懲罰都做完了🥹🥹!<br>幫你直接升級防護罩🧞‍♂️", "進入天堂模式");
        };
    } else {
        // 普通重試
         document.getElementById('actionBtn').onclick = startGame;
    }
}

function showOverlay(title, msg, btnText) {
    document.getElementById('overlay').classList.remove('hidden');
    document.getElementById('rouletteContainer').style.display = 'none';
    document.getElementById('overlayTitle').innerHTML = title;
    document.getElementById('overlayMessage').innerHTML = msg;
    document.getElementById('actionBtn').innerText = btnText;
    document.getElementById('actionBtn').style.display = 'inline-block';
    document.getElementById('actionBtn').onclick = startGame;
}

function updateUI() {
    let modeName = "怪獸PY👾冒險中...";
    let target = HEAVEN_GOAL;
    let progressBarClass = '';
    
    if (currentMode === MODE.HELL) {
        modeName = "怪獸PY👾遭遇困境... ";
        target = HELL_GOAL;
        progressBarClass = 'hell-mode';
    } else if (currentMode === MODE.HEAVEN_BUFF) {
        modeName = "怪獸PY👾冒險中...";
        target = HEAVEN_GOAL;
        progressBarClass = 'buff-mode';
    }
    
    document.getElementById('modeDisplay').innerText = modeName;
    document.getElementById('punishDisplay').innerText = punishmentPoints;
    
    // 更新進度條
    const progressBar = document.getElementById('progressBar');
    const percentage = Math.min((score / target) * 100, 100);
    progressBar.style.width = percentage + '%';
    
    // 更新進度條顏色
    progressBar.className = 'progress-bar-fill ' + progressBarClass;
    
    if (currentMode === MODE.HEAVEN_BUFF) {
        document.getElementById('shieldDisplay').style.display = 'block';
        document.getElementById('shieldCount').innerText = shield;
    } else {
        document.getElementById('shieldDisplay').style.display = 'none';
    }
}

// --- 4. 繪圖與輸入 ---

function drawPlayer() {
    // 如果無敵且正在閃爍 (每5幀閃一次)
    if (player.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }
    
    // 啟用圖片平滑處理以提升品質
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // 使用圖片繪製主角（如果圖片已載入）
    if (imagesLoaded) {
        ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
    } else {
        // 圖片未載入時使用方塊作為後備
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.w, player.h);
    }
    

    
    ctx.globalAlpha = 1.0;
}

function drawObstacles() {
    // 啟用圖片平滑處理
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    obstacles.forEach(obs => {
        if (obs.type === 'ground' && obs.img && obstacleImagesLoaded === 3) {
            // 地面障礙物使用圖片
            ctx.drawImage(obs.img, obs.x, obs.y, obs.w, obs.h);
        } else if (obs.type === 'air' && obs.img && skyObstacleImagesLoaded === 4) {
            // 天空障礙物使用圖片並應用旋轉
            ctx.save();
            
            // 移動到障礙物中心點
            const centerX = obs.x + obs.w / 2;
            const centerY = obs.y + obs.h / 2;
            ctx.translate(centerX, centerY);
            
            // 應用旋轉
            ctx.rotate(obs.rotation);
            
            // 繪製圖片（從中心點繪製）
            ctx.drawImage(obs.img, -obs.w / 2, -obs.h / 2, obs.w, obs.h);
            
            ctx.restore();
        } else {
            // 圖片未載入時使用方塊
            ctx.fillStyle = obs.color;
            ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        }
    });
}

function drawFloor() {
    ctx.fillStyle = '#666';
    ctx.fillRect(0, 510, 1200, 7.5);
}

// 輸入控制 - 按下按鍵
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (gameState === STATE.PLAYING) {
            jump();
        }
    }
    
    // 角色切換控制
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keys.down = true;
    }
});

// 輸入控制 - 放開按鍵
document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keys.down = false;
    }
});

// 手機觸控支援
document.addEventListener('touchstart', (e) => {
     if (gameState === STATE.PLAYING) {
        jump();
    }
});

// 初始化
initGame();