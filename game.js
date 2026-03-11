// ===== GAME STATE =====
const CARD_TYPES = [
    {
        id: 'sawed-off',
        name: 'CƯA SÚNG',
        icon: '🪚',
        desc: 'Bắn gây 2 sát thương',
        cssClass: 'card-sawed-off',
        btnClass: 'sawed-off',
        weight: 7
    },
    {
        id: 'heal',
        name: 'HỒI MÁU',
        icon: '💚',
        desc: 'Hồi 1 máu',
        cssClass: 'card-heal',
        btnClass: 'heal',
        weight: 7
    },
    {
        id: 'skip',
        name: 'SKIP LƯỢT',
        icon: '⏭️',
        desc: 'Đối thủ mất lượt',
        cssClass: 'card-skip',
        btnClass: 'skip',
        weight: 7
    },
    {
        id: 'add-bullet',
        name: 'NẠP ĐẠN',
        icon: '➕',
        desc: 'Thêm 1 viên đạn',
        cssClass: 'card-add-bullet',
        btnClass: 'add-bullet',
        weight: 18
    },
    {
        id: 'remove-bullet',
        name: 'RÚT ĐẠN',
        icon: '➖',
        desc: 'Rút 1 viên đạn',
        cssClass: 'card-remove-bullet',
        btnClass: 'remove-bullet',
        weight: 4
    },
    {
        id: 'steal',
        name: 'LẤY BÀI',
        icon: '🤏',
        desc: 'Lấy 1 lá của đối thủ',
        cssClass: 'card-steal',
        btnClass: 'steal',
        weight: 4
    },
    {
        id: 'sure-shot',
        name: 'BÁCH TRÚNG',
        icon: '🎯',
        desc: '95% bắn trúng',
        cssClass: 'card-sure-shot',
        btnClass: 'sure-shot',
        weight: 3
    },
    {
        id: 'power-shot',
        name: 'CƯỜNG SÚNG',
        icon: '💣',
        desc: 'Bắn gây 3 sát thương',
        cssClass: 'card-power-shot',
        btnClass: 'power-shot',
        weight: 5
    },
    {
        id: 'shield',
        name: 'GIÁP',
        icon: '🛡️',
        desc: 'Hồi 1 giáp',
        cssClass: 'card-shield',
        btnClass: 'shield',
        weight: 20
    },
    {
        id: 'armor-pierce',
        name: 'XUYÊN GIÁP',
        icon: '🗡️',
        desc: 'Bắn xuyên qua giáp',
        cssClass: 'card-armor-pierce',
        btnClass: 'armor-pierce',
        weight: 5
    },
    {
        id: 'suicide-pact',
        name: 'QUYẼT TỬ',
        icon: '💢',
        desc: 'Nạp full 6 viên đạn',
        cssClass: 'card-suicide-pact',
        btnClass: 'suicide-pact',
        weight: 3
    },
    {
        id: 'escape',
        name: 'CHẠY TRỐN',
        icon: '💨',
        desc: 'Rút toàn bộ đạn ra',
        cssClass: 'card-escape',
        btnClass: 'escape',
        weight: 4
    },
    {
        id: 'armor-break',
        name: 'PHÁ GIÁP',
        icon: '🔩',
        desc: 'Phá toàn bộ giáp đối thủ',
        cssClass: 'card-armor-break',
        btnClass: 'armor-break',
        weight: 4
    },
    {
        id: 'blood-ritual',
        name: 'HUYẾT TẮ',
        icon: '🩸',
        desc: 'Cả 2 về 1 máu',
        cssClass: 'card-blood-ritual',
        btnClass: 'blood-ritual',
        weight: 3
    },
    {
        id: 'burn',
        name: 'ĐỐT CHÁY',
        icon: '🔥',
        desc: 'Cả 2 mất sạch bài',
        cssClass: 'card-burn',
        btnClass: 'burn',
        weight: 2
    }
];

// Build weighted pool for card drawing
function drawRandomCard() {
    const totalWeight = CARD_TYPES.reduce((sum, c) => sum + (c.weight || 10), 0);
    let roll = Math.random() * totalWeight;
    for (const card of CARD_TYPES) {
        roll -= (card.weight || 10);
        if (roll <= 0) return { ...card, uid: Date.now() + Math.random() };
    }
    return { ...CARD_TYPES[0], uid: Date.now() + Math.random() };
}

const MAX_HAND_SIZE = 6;

let gameState = {
    players: [],
    currentPlayer: 0,
    chambers: [false, false, false, false, false, false],
    currentChamber: 0,
    round: 1,
    sawedOff: false,
    powerShot: false,
    armorPierce: false,
    sureShot: false,
    skipNext: false,
    isProcessing: false,
    gameOver: false,
    penalty: '',
    armorBreak: false
};

// ===== INIT =====
function updateNameInputs() {
    const count = parseInt(document.getElementById('player-count').value) || 3;
    const container = document.getElementById('name-inputs-container');
    container.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        const div = document.createElement('div');
        div.className = 'name-input-group';
        div.innerHTML = `
            <label for="p${i}-name">Người chơi ${i}</label>
            <input type="text" id="p${i}-name" placeholder="Tên..." maxlength="12" value="Người chơi ${i}">
        `;
        container.appendChild(div);
    }
}

// Call once on load
window.addEventListener('DOMContentLoaded', updateNameInputs);

function startGame() {    
    const count = parseInt(document.getElementById('player-count').value) || 3;
    const penalty = document.getElementById('penalty-text').value.trim();

    // Block start if no penalty entered
    if (!penalty) {
        const input = document.getElementById('penalty-text');
        input.style.borderColor = '#ff3355';
        input.style.boxShadow = '0 0 20px rgba(255,51,85,0.4)';
        input.placeholder = 'Phải nhập hình phạt trước khi chơi!';
        input.focus();
        input.animate([
            { transform: 'translateX(-6px)' },
            { transform: 'translateX(6px)' },
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(0)' }
        ], { duration: 300 });
        setTimeout(() => {
            input.style.borderColor = '';
            input.style.boxShadow = '';
        }, 2000);
        return;
    }
    gameState.penalty = penalty;

    // Build dynamic players array
    gameState.players = [];
    for (let i = 1; i <= count; i++) {
        const nameInput = document.getElementById(`p${i}-name`);
        const pName = (nameInput && nameInput.value.trim()) || `Người chơi ${i}`;
        gameState.players.push({
            name: pName,
            hp: 3, maxHp: 3,
            armor: 0, maxArmor: 3,
            hand: [],
            skipNext: false 
        });
    }

    gameState.currentPlayer = 0;
    gameState.round = 1;
    gameState.sawedOff = false;
    gameState.powerShot = false;
    gameState.armorPierce = false;
    gameState.sureShot = false;
    gameState.isProcessing = false;
    gameState.gameOver = false;
    gameState.armorBreak = false;

    resetChambers();
    createPlayerPanels();

    // Show penalty banner
    const banner = document.getElementById('penalty-banner');
    if (penalty) {
        banner.textContent = `⚠️ Hình phạt: ${penalty}`;
        banner.style.display = 'block';
    } else {
        banner.style.display = 'none';
    }

    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');

    document.getElementById('game-log').innerHTML = '';
    addLog('🎮 Trò chơi bắt đầu! Chúc may mắn!', 'log-info');
    addLog('🔫 Súng đã nạp 1 viên đạn ngẫu nhiên', 'log-info');

    updateUI();
    startTurn();
}

function resetChambers() {
    gameState.chambers = [false, false, false, false, false, false];
    const bulletPos = Math.floor(Math.random() * 6);
    gameState.chambers[bulletPos] = true;
    gameState.currentChamber = 0;
}

// ===== TURN MANAGEMENT =====
function startTurn() {
    if (gameState.gameOver) return;

    // Find next ALIVE player
    let loops = 0;
    while (gameState.players[gameState.currentPlayer].hp <= 0 && loops < gameState.players.length) {
        gameState.currentPlayer = (gameState.currentPlayer + 1) % gameState.players.length;
        loops++;
    }

    // Check if game is already over (safety)
    const aliveCount = gameState.players.filter(p => p.hp > 0).length;
    if (aliveCount <= 1) return;

    // Check skip
    const player = gameState.players[gameState.currentPlayer];
    if (player.skipNext) {
        player.skipNext = false;
        addLog(`⏭️ ${player.name} bị mất lượt!`, 'log-card');
        nextPlayer();
        setTimeout(() => startTurn(), 800);
        return;
    }

    // Reset per-turn modifiers
    gameState.sawedOff = false;
    gameState.powerShot = false;
    gameState.armorPierce = false;
    gameState.sureShot = false;
    gameState.armorBreak = false;

    // Draw a card (if hand < MAX)
    if (player.hand.length < MAX_HAND_SIZE) {
        // Enforce stacking limits: max 1 for shield/burn, max 2 for others
        const SINGLE_LIMIT = ['shield', 'burn'];
        let card = null;
        for (let attempt = 0; attempt < 15; attempt++) {
            const candidate = drawRandomCard();
            const limit = SINGLE_LIMIT.includes(candidate.id) ? 1 : 2;
            const count = player.hand.filter(c => c.id === candidate.id).length;
            if (count < limit) { card = candidate; break; }
        }
        if (card) {
            player.hand.push(card);
            SFX.cardDraw();
            addLog(`🃏 ${player.name} rút được lá "${card.name}"`, 'log-info');
        } else {
            addLog(`🃏 ${player.name} rút bài nhưng tay đã đầy loại!`, 'log-info');
        }
    } else {
        addLog(`🃏 ${player.name} đã đầy tay (${MAX_HAND_SIZE} lá), không rút thêm!`, 'log-info');
    }

    updateUI();
    renderHands();
}

function nextPlayer() {
    let nextIdx = (gameState.currentPlayer + 1) % gameState.players.length;
    
    // Find next alive
    let loops = 0;
    while (gameState.players[nextIdx].hp <= 0 && loops < gameState.players.length) {
        nextIdx = (nextIdx + 1) % gameState.players.length;
        loops++;
    }
    
    if (nextIdx < gameState.currentPlayer) {
        gameState.round++;
    }
    gameState.currentPlayer = nextIdx;
}

// ===== BUILD UI =====
function createPlayerPanels() {
    const topContainer = document.getElementById('players-container-top');
    const bottomContainer = document.getElementById('players-container-bottom');
    if (topContainer) topContainer.innerHTML = '';
    if (bottomContainer) bottomContainer.innerHTML = '';

    gameState.players.forEach((p, i) => {
        const emoji = ['😎', '😈', '🤖', '👽', '🤡'][i % 5];
        const panelHtml = `
            <div class="player-panel" id="p${i}-panel">
                <div class="player-avatar">
                    <div class="avatar-ring" id="p${i}-ring">
                        <span class="avatar-emoji">${emoji}</span>
                    </div>
                </div>
                <div class="player-name" id="p${i}-display-name">${p.name}</div>
                <div class="health-bar">
                    <div class="hearts" id="p${i}-hearts"></div>
                    <div class="armor-bar" id="p${i}-armor"></div>
                </div>
                <div class="player-card-slot" id="p${i}-card-slot"></div>
            </div>
        `;
        if (topContainer) topContainer.insertAdjacentHTML('beforeend', panelHtml);
    });
}

// ===== CARD SYSTEM =====
function renderHands() {
    for (let i = 0; i < gameState.players.length; i++) {
        renderPlayerHand(i, `p${i}-card-slot`);
    }
    renderActionButtons();
}

function renderPlayerHand(playerIndex, slotId) {
    const slot = document.getElementById(slotId);
    const hand = gameState.players[playerIndex].hand;
    const isActive = gameState.currentPlayer === playerIndex;

    slot.innerHTML = '';

    if (hand.length === 0) {
        slot.innerHTML = '<div style="font-size:11px;color:#555;">Chưa có lá bài</div>';
        return;
    }

    hand.forEach((card, i) => {
        const cardEl = document.createElement('div');
        cardEl.className = `skill-card ${card.cssClass} ${isActive ? '' : 'inactive-card'}`;
        cardEl.innerHTML = `
            <span class="card-icon">${card.icon}</span>
            <span class="card-name">${card.name}</span>
            <span class="card-desc">${card.desc}</span>
        `;
        slot.appendChild(cardEl);
    });
}

function renderActionButtons() {
    const actionsDiv = document.getElementById('card-actions');
    const player = gameState.players[gameState.currentPlayer];
    actionsDiv.innerHTML = '';

    if (player.hand.length === 0 || gameState.isProcessing) return;

    player.hand.forEach((card, i) => {
        const btn = document.createElement('button');
        btn.className = `btn-use-card ${card.btnClass}`;
        btn.innerHTML = `${card.icon} ${card.name}`;
        btn.onclick = () => useCard(i);
        actionsDiv.appendChild(btn);
    });
}

function useCard(cardIndex) {
    if (gameState.isProcessing) return;

    const player = gameState.players[gameState.currentPlayer];
    const opponentIndex = gameState.currentPlayer === 0 ? 1 : 0;
    const card = player.hand[cardIndex];
    if (!card) return;

    let consumed = true;

    switch (card.id) {
        case 'sawed-off':
            gameState.sawedOff = true;
            SFX.cardUse();
            addLog(`🪚 ${player.name} cưa nòng súng! Phát bắn tiếp theo gây 2 sát thương!`, 'log-card');
            break;

        case 'heal':
            if (player.hp < player.maxHp) {
                player.hp++;
                SFX.cardUse();
                addLog(`💚 ${player.name} hồi 1 máu! (${player.hp}/${player.maxHp})`, 'log-card');
            } else {
                addLog(`💚 ${player.name} đã đầy máu, không thể hồi thêm!`, 'log-card');
                consumed = false;
            }
            break;

        case 'skip':
            promptTargetSelection({
                title: 'CHỌN NGƯỜI ĐỂ SKIP LƯỢT',
                onSelect: (targetIdx) => {
                    gameState.players[targetIdx].skipNext = true;
                    SFX.cardUse();
                    addLog(`⏭️ ${player.name} sử dụng Skip! ${gameState.players[targetIdx].name} sẽ mất lượt tiếp theo!`, 'log-card');
                    finishCardUse(cardIndex);
                }
            });
            return; // Wait for selection

        case 'add-bullet':
            const emptyChambers = [];
            gameState.chambers.forEach((c, i) => { if (!c) emptyChambers.push(i); });
            if (emptyChambers.length > 0) {
                const idx = emptyChambers[Math.floor(Math.random() * emptyChambers.length)];
                gameState.chambers[idx] = true;
                const bulletCount = gameState.chambers.filter(c => c).length;
                addLog(`➕ ${player.name} nạp thêm 1 viên đạn! (${bulletCount}/6 viên)`, 'log-card');
            } else {
                addLog(`➕ Ổ đạn đã đầy, không thể nạp thêm!`, 'log-card');
                consumed = false;
            }
            break;

        case 'remove-bullet':
            const loadedChambers = [];
            gameState.chambers.forEach((c, i) => { if (c) loadedChambers.push(i); });
            if (loadedChambers.length > 0) {
                const idx = loadedChambers[Math.floor(Math.random() * loadedChambers.length)];
                gameState.chambers[idx] = false;
                const bulletCount = gameState.chambers.filter(c => c).length;
                SFX.cardUse();
                addLog(`➖ ${player.name} rút bớt 1 viên đạn! (${bulletCount}/6 viên)`, 'log-card');
            } else {
                addLog(`➖ Ổ đạn trống, không có đạn để rút!`, 'log-card');
                consumed = false;
            }
            break;

        case 'sure-shot':
            gameState.sureShot = true;
            SFX.cardUse();
            addLog(`🎯 ${player.name} kích hoạt Bách Trúng! 95% bắn trúng!`, 'log-card');
            break;

        case 'power-shot':
            gameState.powerShot = true;
            SFX.cardUse();
            addLog(`💣 ${player.name} kích hoạt Cường Súng! Phát bắn gây 3 sát thương!`, 'log-card');
            break;

        case 'shield':
            if (player.armor < player.maxArmor) {
                player.armor++;
                SFX.armorGain();
                addLog(`🛡️ ${player.name} trang bị giáp! (🛡️${player.armor}/${player.maxArmor})`, 'log-card');
            } else {
                addLog(`🛡️ ${player.name} đã đầy giáp!`, 'log-card');
                consumed = false;
            }
            break;

        case 'armor-pierce':
            gameState.armorPierce = true;
            SFX.cardUse();
            addLog(`🗡️ ${player.name} kích hoạt Xuyên Giáp! Phát bắn xuyên thẳng vào máu!`, 'log-card');
            break;

        case 'suicide-pact':
            gameState.chambers = [true, true, true, true, true, true];
            SFX.suicidePact();
            addLog(`💢 ${player.name} dùng Quyết Tử! Toàn bộ 6 viên đạn nạp vào súng!`, 'log-card');
            break;

        case 'escape':
            gameState.chambers = [false, false, false, false, false, false];
            SFX.escape();
            addLog(`💨 ${player.name} dùng Chạy Trốn! Toàn bộ đạn bị rút ra khỏi súng!`, 'log-card');
            break;

        case 'armor-break':
            promptTargetSelection({
                title: 'CHỌN MỤC TIÊU PHÁ GIÁP',
                onSelect: (targetIdx) => {
                    gameState.armorBreakTarget = targetIdx;
                    gameState.armorBreak = true;
                    SFX.cardUse();
                    addLog(`🔩 ${player.name} nhắm Phá Giáp vào ${gameState.players[targetIdx].name}! Phát bắn trúng sẽ hủy toàn bộ giáp!`, 'log-card');
                    finishCardUse(cardIndex);
                }
            });
            return; // Wait for selection

        case 'blood-ritual':
            gameState.players.forEach(p => { if (p.hp > 0) p.hp = 1; });
            SFX.bloodRitual();
            addLog(`🩸 ${player.name} dùng Huyết Tế! TẤT CẢ người chơi về còn 1 máu!`, 'log-card');
            break;

        case 'burn':
            gameState.players.forEach(p => p.hand = []);
            addLog(`🔥 ${player.name} dùng Đốt Cháy! Toàn bộ bài trên sân bị thiêu rụi!`, 'log-card');
            consumed = false; // card itself burns too
            break;

        case 'steal':
            promptTargetSelection({
                title: 'CHỌN NGƯỜI ĐỂ LẤY BÀI',
                filter: (pIdx) => gameState.players[pIdx].hand.length > 0,
                onSelect: (targetIdx) => {
                    showStealPicker(cardIndex, targetIdx);
                },
                onEmpty: () => {
                    addLog(`🤏 Không ai có bài để lấy!`, 'log-card');
                    finishCardUse(cardIndex, false);
                }
            });
            return; // Wait for selection
    }

    finishCardUse(cardIndex, consumed);
}

function finishCardUse(cardIndex, consumed = true) {
    if (consumed) {
        gameState.players[gameState.currentPlayer].hand.splice(cardIndex, 1);
    }
    updateUI();
    renderHands();
}

// ===== TARGET SELECTION =====
function promptTargetSelection(config) {
    const overlay = document.getElementById('target-selection-overlay');
    const title = document.getElementById('target-modal-title');
    const list = document.getElementById('target-list');
    
    title.textContent = config.title || 'CHỌN MỤC TIÊU';
    list.innerHTML = '';
    
    let hasValidTargets = false;

    gameState.players.forEach((p, idx) => {
        // Skip current player and dead players
        if (idx === gameState.currentPlayer || p.hp <= 0) return;
        
        // Optional custom filter
        if (config.filter && !config.filter(idx)) return;
        
        hasValidTargets = true;
        const btn = document.createElement('button');
        btn.className = 'btn-target-select';
        
        const emoji = ['😎', '😈', '🤖', '👽', '🤡'][idx % 5];
        btn.innerHTML = `<span style="font-size:24px">${emoji}</span> ${p.name}`;
        
        btn.onclick = () => {
            closeTargetModal();
            config.onSelect(idx);
        };
        list.appendChild(btn);
    });

    if (!hasValidTargets) {
        if (config.onEmpty) config.onEmpty();
        return;
    }

    overlay.classList.remove('hidden');
}

function closeTargetModal() {
    document.getElementById('target-selection-overlay').classList.add('hidden');
}

// ===== SHOOTING =====
function promptShoot() {
    if (gameState.isProcessing || gameState.gameOver) return;
    
    // Auto-shoot if only 1 target left
    const aliveTargets = [];
    gameState.players.forEach((p, idx) => {
        if (idx !== gameState.currentPlayer && p.hp > 0) aliveTargets.push(idx);
    });

    if (aliveTargets.length === 1) {
        shoot(aliveTargets[0]);
    } else {
        promptTargetSelection({
            title: 'CHỌN NGƯỜI ĐỂ BẮN 💥',
            onSelect: (targetIdx) => shoot(targetIdx)
        });
    }
}

function shoot(targetIndex) {
    if (gameState.isProcessing || gameState.gameOver) return;
    gameState.isProcessing = true;

    const shootBtn = document.getElementById('shoot-btn');
    shootBtn.disabled = true;

    // Spin animation
    const cylinder = document.getElementById('cylinder');
    cylinder.classList.add('spinning');
    SFX.cylinder();

    setTimeout(() => {
        cylinder.classList.remove('spinning');

        const shooterIndex = gameState.currentPlayer;
        const shooter = gameState.players[shooterIndex];
        const target = gameState.players[targetIndex];
        let hasBullet = gameState.chambers[gameState.currentChamber];

        // Bách Trúng: 95% guaranteed hit
        if (gameState.sureShot && !hasBullet) {
            hasBullet = Math.random() < 0.95;
            if (hasBullet) {
                addLog(`🎯 Bách Trúng phát huy! Viên đạn tìm đến mục tiêu!`, 'log-card');
            }
        }

        if (hasBullet) {
            // Determine damage
            let damage = 1;
            if (gameState.powerShot) damage = 3;
            else if (gameState.sawedOff) damage = 2;

            // Apply damage: armor first, then HP (unless armor-pierce)
            let armorDmg = 0;
            let hpDmg = damage;

            if (gameState.armorBreak && gameState.armorBreakTarget === targetIndex && target.armor > 0) {
                addLog(`🔩 Áo giáp của ${target.name} bị vỡ vụn do Phá Giáp!`, 'log-hit');
                target.armor = 0;
                SFX.armorHit();
            }

            if (!gameState.armorPierce && target.armor > 0) {
                armorDmg = Math.min(target.armor, damage);
                target.armor -= armorDmg;
                hpDmg = damage - armorDmg;
                if (armorDmg > 0) SFX.armorHit();
            }
            target.hp = Math.max(0, target.hp - hpDmg);

            SFX.gunShot();
            if (hpDmg > 0) setTimeout(() => SFX.heartLoss(), 200);

            // Flash & blood overlay
            document.getElementById('shot-overlay').classList.add('flash');
            document.getElementById('blood-overlay').classList.add('show');
            setTimeout(() => {
                document.getElementById('shot-overlay').classList.remove('flash');
                document.getElementById('blood-overlay').classList.remove('show');
            }, 1000);

            // Build log message
            let logMsg = `💥 BANG! ${shooter.name} bắn trúng ${target.name}!`;
            if (gameState.powerShot) logMsg = `💣💥 BANG! Cường Súng! ${shooter.name} bắn trúng ${target.name}!`;
            else if (gameState.sawedOff) logMsg = `💥💥 BANG! Súng cưa! ${shooter.name} bắn trúng ${target.name}!`;
            if (gameState.armorPierce) logMsg += ` 🗡️Xuyên giáp!`;
            if (gameState.armorBreak) logMsg += ` 🔩Phá giáp!`;
            if (armorDmg > 0) logMsg += ` -${armorDmg}🛡️`;
            if (hpDmg > 0) logMsg += ` -${hpDmg}❤️`;
            logMsg += ` (${target.hp}HP ${target.armor}🛡️)`;
            addLog(logMsg, 'log-hit');

            // Remove used bullet
            gameState.chambers[gameState.currentChamber] = false;

            // Check death
            if (target.hp <= 0) {
                gameState.gameOver = true;
                updateUI();
                renderHands();
                setTimeout(() => endGame(targetIndex), 1200);
                SFX.gameOver();
                gameState.isProcessing = false;
                return;
            }

            // If all bullets are gone, reload
            if (!gameState.chambers.some(c => c)) {
                setTimeout(() => {
                    resetChambers();
                    addLog('🔫 Ổ đạn trống! Nạp lại 1 viên đạn ngẫu nhiên.', 'log-info');
                    updateUI();
                }, 800);
            }
        } else {
            // SAFE — missed
            SFX.gunClick();
            addLog(`😮‍💨 CLICK! ${shooter.name} bắn trượt ${target.name}!`, 'log-safe');
        }

        // Advance chamber
        advanceChamber();
        gameState.sureShot = false;
        gameState.armorBreak = false;
        gameState.armorBreakTarget = null;

        // Next player
        nextPlayer();
        updateUI();
        renderHands();

        setTimeout(() => {
            gameState.isProcessing = false;
            shootBtn.disabled = false;
            startTurn();
        }, 1000);

    }, 800);
}

function advanceChamber() {
    // Random spin — no one can predict the next chamber
    gameState.currentChamber = Math.floor(Math.random() * 6);
}

function animateHeartLoss(playerIndex, damage) {
    const heartsId = `p${playerIndex}-hearts`;
    const heartsContainer = document.getElementById(heartsId);
    if (!heartsContainer) return;
    const hearts = heartsContainer.querySelectorAll('.heart:not(.lost)');

    for (let i = 0; i < damage && i < hearts.length; i++) {
        const heartToLose = hearts[hearts.length - 1 - i];
        if (heartToLose) {
            heartToLose.classList.add('damage-anim');
            setTimeout(() => {
                heartToLose.classList.add('lost');
            }, 500);
        }
    }
}

// ===== UI UPDATES =====
function updateUI() {
    // Player panels
    gameState.players.forEach((p, i) => {
        const panel = document.getElementById(`p${i}-panel`);
        if (panel) {
            panel.classList.toggle('active-player', gameState.currentPlayer === i);
        }
    });

    // Turn indicator
    const shooter = gameState.players[gameState.currentPlayer];
    document.getElementById('turn-text').textContent = `Lượt của ${shooter.name}`;

    // Round
    document.getElementById('round-num').textContent = gameState.round;

    // Hearts & Armor loop
    gameState.players.forEach((p, i) => {
        updateHearts(`p${i}-hearts`, p.hp, p.maxHp);
        updateArmor(`p${i}-armor`, p.armor, p.maxArmor);
        
        // Dead visual feedback
        const panel = document.getElementById(`p${i}-panel`);
        if (panel) {
            panel.classList.toggle('dead', p.hp <= 0);
        }
    });

    // Cylinder visual
    updateCylinder();

    // Chamber info
    const bulletCount = gameState.chambers.filter(c => c).length;
    document.getElementById('bullet-count').textContent = `🔴 ${bulletCount} viên đạn`;
    document.getElementById('chamber-position').textContent = `Ổ đạn đã quay ngẫu nhiên`;
}

function updateHearts(containerId, hp, maxHp) {
    const container = document.getElementById(containerId);
    let html = '';
    for (let i = 0; i < maxHp; i++) {
        if (i < hp) {
            html += '<span class="heart">❤️</span>';
        } else {
            html += '<span class="heart lost">🖤</span>';
        }
    }
    container.innerHTML = html;
}

function updateArmor(containerId, armor, maxArmor) {
    const container = document.getElementById(containerId);
    if (!container) return;
    let html = '';
    for (let i = 0; i < maxArmor; i++) {
        if (i < armor) {
            html += '<span class="armor-icon">🛡️</span>';
        } else {
            html += '<span class="armor-icon lost">🛡️</span>';
        }
    }
    container.innerHTML = html;
}

function updateCylinder() {
    const chambers = document.querySelectorAll('.chamber');
    chambers.forEach((chamberEl, i) => {
        // Hide bullet positions — keep it mysterious!
        chamberEl.classList.remove('has-bullet');
        chamberEl.classList.toggle('current', i === gameState.currentChamber);
    });
}

// ===== LOG =====
function addLog(message, className = '') {
    const log = document.getElementById('game-log');
    const entry = document.createElement('div');
    entry.className = `log-entry ${className}`;
    entry.textContent = message;
    log.insertBefore(entry, log.firstChild);

    while (log.children.length > 30) {
        log.removeChild(log.lastChild);
    }
}

// ===== GAME OVER =====
function endGame(loserIndex) {
    const winner = loserIndex === 0 ? 1 : 0;
    const winnerName = gameState.players[winner].name;
    const loserName = gameState.players[loserIndex].name;

    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('gameover-screen').classList.add('active');

    document.getElementById('winner-text').textContent = winnerName;
    document.getElementById('winner-subtitle').textContent = `đã hạ gục ${loserName}! 🎉`;
    SFX.win();

    document.getElementById('gameover-stats').innerHTML = `
        <p>⚔️ Tổng số vòng: ${gameState.round}</p>
        <p>❤️ ${winnerName} còn ${gameState.players[winner].hp} mạng</p>
    `;

    const penaltyDisplay = document.getElementById('penalty-display');
    if (gameState.penalty) {
        penaltyDisplay.innerHTML = `
            <div class="penalty-result">
                <div class="penalty-label">⚠️ HÌNH PHẠT CHO</div>
                <div class="penalty-loser">${loserName}</div>
                <div class="penalty-text-display">${gameState.penalty}</div>
            </div>
        `;
        penaltyDisplay.style.display = 'block';
    } else {
        penaltyDisplay.style.display = 'none';
    }
}

function restartGame() {
    // Clean up all screens
    document.getElementById('gameover-screen').classList.remove('active');
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('start-screen').classList.add('active');

    // Reset UI elements
    gameState.players.forEach((p, i) => {
        const slot = document.getElementById(`p${i}-card-slot`);
        if (slot) slot.innerHTML = '';
        const armor = document.getElementById(`p${i}-armor`);
        if (armor) armor.innerHTML = '';
    });
    
    document.getElementById('card-actions').innerHTML = '';
    document.getElementById('game-log').innerHTML = '';

    // Re-enable shoot button in case it was disabled
    const shootBtn = document.getElementById('shoot-btn');
    if (shootBtn) shootBtn.disabled = false;

    // Remove steal overlay if open
    const stealOverlay = document.getElementById('steal-overlay');
    if (stealOverlay) stealOverlay.remove();

    // Reset all game state flags completely
    gameState.isProcessing = false;
    gameState.sawedOff = false;
    gameState.powerShot = false;
    gameState.armorPierce = false;
    gameState.sureShot = false;
    gameState.skipNext = false;
    gameState.gameOver = false;
    gameState.armorBreak = false;
    gameState.armorBreakTarget = null;
}

// ===== HELPERS =====
function toggleRules() {
    const panel = document.getElementById('rules-panel');
    panel.classList.toggle('hidden');
}

// ===== STEAL PICKER =====
function showStealPicker(stealCardIndex, opponentIndex) {
    const opponent = gameState.players[opponentIndex];

    // Create overlay modal
    let overlay = document.getElementById('steal-overlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'steal-overlay';
    overlay.style.cssText = `
        position:fixed; top:0; left:0; width:100%; height:100%;
        background:rgba(0,0,0,0.85); z-index:200;
        display:flex; align-items:center; justify-content:center;
        animation: logFade 0.3s ease-out;
    `;

    const modal = document.createElement('div');
    modal.style.cssText = `
        background:#1a1a28; border:2px solid #aa44ff; border-radius:20px;
        padding:28px 24px; max-width:500px; width:90%; text-align:center;
        box-shadow: 0 0 40px rgba(170,68,255,0.3);
    `;

    const title = document.createElement('div');
    title.style.cssText = `
        font-family:'Orbitron',sans-serif; font-size:14px; font-weight:700;
        color:#aa44ff; letter-spacing:2px; margin-bottom:18px;
    `;
    title.textContent = `🤏 CHỌN LÁ BÀI CỦA ${opponent.name.toUpperCase()}`;
    modal.appendChild(title);

    const cardGrid = document.createElement('div');
    cardGrid.style.cssText = `
        display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-bottom:18px;
    `;

    opponent.hand.forEach((card, i) => {
        const cardBtn = document.createElement('div');
        cardBtn.className = `skill-card ${card.cssClass}`;
        cardBtn.style.cssText = `cursor:pointer; width:100px; padding:10px 8px; transition:all 0.3s;`;
        cardBtn.innerHTML = `
            <span class="card-icon">${card.icon}</span>
            <span class="card-name">${card.name}</span>
            <span class="card-desc">${card.desc}</span>
        `;
        cardBtn.onmouseenter = () => { cardBtn.style.transform = 'translateY(-4px) scale(1.05)'; cardBtn.style.filter = 'brightness(1.3)'; };
        cardBtn.onmouseleave = () => { cardBtn.style.transform = ''; cardBtn.style.filter = ''; };
        cardBtn.onclick = () => confirmSteal(stealCardIndex, opponentIndex, i);
        cardGrid.appendChild(cardBtn);
    });

    modal.appendChild(cardGrid);

    const cancelBtn = document.createElement('button');
    cancelBtn.style.cssText = `
        padding:10px 30px; font-family:'Orbitron',sans-serif; font-size:11px;
        font-weight:600; letter-spacing:1px; color:#888; background:transparent;
        border:1px solid #444; border-radius:10px; cursor:pointer;
    `;
    cancelBtn.textContent = 'HỦY';
    cancelBtn.onclick = () => overlay.remove();
    modal.appendChild(cancelBtn);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
}

function confirmSteal(stealCardIndex, opponentIndex, chosenIdx) {
    // Remove overlay
    const overlay = document.getElementById('steal-overlay');
    if (overlay) overlay.remove();

    const player = gameState.players[gameState.currentPlayer];
    const opponent = gameState.players[opponentIndex];
    const stolenCard = opponent.hand.splice(chosenIdx, 1)[0];

    // Remove the steal card from player's hand
    player.hand.splice(stealCardIndex, 1);

    if (player.hand.length < MAX_HAND_SIZE) {
        player.hand.push({ ...stolenCard, uid: Date.now() + Math.random() });
        addLog(`🤏 ${player.name} lấy được lá "${stolenCard.name}" từ ${opponent.name}!`, 'log-card');
    } else {
        addLog(`🤏 ${player.name} lấy lá "${stolenCard.name}" từ ${opponent.name} nhưng tay đã đầy, lá bài bị hủy!`, 'log-card');
    }

    updateUI();
    renderHands();
}

