// ===== SOUND ENGINE (Web Audio API — no files needed) =====
const SFX = (() => {
    let ctx = null;

    function getCtx() {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }

    // --- helpers ---
    function playOsc(type, freq, endFreq, duration, volume = 0.5, startTime = 0) {
        const c = getCtx();
        const t = c.currentTime + startTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain);
        gain.connect(c.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.start(t);
        osc.stop(t + duration);
    }

    function playNoise(duration, volume = 0.3, bandFreq = 1000, startTime = 0) {
        const c = getCtx();
        const t = c.currentTime + startTime;
        const bufferSize = c.sampleRate * duration;
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const source = c.createBufferSource();
        source.buffer = buffer;
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = bandFreq;
        filter.Q.value = 0.5;
        const gain = c.createGain();
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        source.start(t);
        source.stop(t + duration);
    }

    // ---- sound effects ----

    function gunShot() {
        const c = getCtx();
        const now = c.currentTime;

        // --- Layer 1: Ultra-sharp crack transient (very short, very loud) ---
        const crackBuf = c.createBuffer(1, c.sampleRate * 0.03, c.sampleRate);
        const crackData = crackBuf.getChannelData(0);
        for (let i = 0; i < crackData.length; i++) crackData[i] = (Math.random() * 2 - 1);
        const crack = c.createBufferSource();
        crack.buffer = crackBuf;
        const crackFilter = c.createBiquadFilter();
        crackFilter.type = 'highpass';
        crackFilter.frequency.value = 1500;
        const crackGain = c.createGain();
        crackGain.gain.setValueAtTime(3.0, now);
        crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        crack.connect(crackFilter);
        crackFilter.connect(crackGain);
        crackGain.connect(c.destination);
        crack.start(now);

        // --- Layer 2: Massive low-frequency boom ---
        const boomBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate);
        const boomData = boomBuf.getChannelData(0);
        for (let i = 0; i < boomData.length; i++) boomData[i] = (Math.random() * 2 - 1);
        const boom = c.createBufferSource();
        boom.buffer = boomBuf;
        const boomFilter = c.createBiquadFilter();
        boomFilter.type = 'lowpass';
        boomFilter.frequency.value = 180;
        const boomGain = c.createGain();
        boomGain.gain.setValueAtTime(2.5, now);
        boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        boom.connect(boomFilter);
        boomFilter.connect(boomGain);
        boomGain.connect(c.destination);
        boom.start(now);

        // --- Layer 3: Mid-range body (the "punch") ---
        const midBuf = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate);
        const midData = midBuf.getChannelData(0);
        for (let i = 0; i < midData.length; i++) midData[i] = (Math.random() * 2 - 1);
        const mid = c.createBufferSource();
        mid.buffer = midBuf;
        const midFilter = c.createBiquadFilter();
        midFilter.type = 'bandpass';
        midFilter.frequency.value = 350;
        midFilter.Q.value = 0.8;
        const midGain = c.createGain();
        midGain.gain.setValueAtTime(1.8, now);
        midGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        mid.connect(midFilter);
        midFilter.connect(midGain);
        midGain.connect(c.destination);
        mid.start(now);

        // --- Layer 4: Oscillator thud (sub bass hit) ---
        const osc = c.createOscillator();
        const oscGain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.2);
        oscGain.gain.setValueAtTime(1.5, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(oscGain);
        oscGain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.35);

        // --- Layer 5: Reverb tail ---
        const revBuf = c.createBuffer(1, c.sampleRate * 0.8, c.sampleRate);
        const revData = revBuf.getChannelData(0);
        for (let i = 0; i < revData.length; i++) revData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revData.length, 2);
        const rev = c.createBufferSource();
        rev.buffer = revBuf;
        const revGain = c.createGain();
        revGain.gain.setValueAtTime(0.5, now + 0.06);
        revGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        rev.connect(revGain);
        revGain.connect(c.destination);
        rev.start(now + 0.04);
    }

    function gunClick() {
        // Dry click = short metallic noise
        playNoise(0.04, 0.5, 3000);
        playOsc('square', 1200, 400, 0.08, 0.15);
    }

    function cardDraw() {
        // Quick swish
        playNoise(0.12, 0.25, 5000);
        playOsc('sine', 600, 1200, 0.12, 0.12);
    }

    function cardUse() {
        // Satisfying pop/whoosh
        playOsc('sine', 300, 800, 0.15, 0.3);
        playOsc('sine', 800, 300, 0.12, 0.15, 0.05);
    }

    function heartLoss() {
        // Dull thud + low tone
        playNoise(0.1, 0.6, 150);
        playOsc('sine', 120, 60, 0.4, 0.5);
    }

    function cylinder() {
        // Spinning ratchet click series
        for (let i = 0; i < 5; i++) {
            playNoise(0.03, 0.25, 3500, i * 0.05);
            playOsc('square', 800, 400, 0.03, 0.12, i * 0.05);
        }
    }

    function gameOver() {
        // Dramatic descending chord
        playOsc('sawtooth', 220, 110, 1.2, 0.4);
        playOsc('sawtooth', 277, 138, 1.2, 0.3, 0.1);
        playOsc('sawtooth', 330, 165, 1.0, 0.25, 0.3);
        playNoise(1.2, 0.15, 200);
    }

    function win() {
        // Victory fanfare
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => playOsc('sine', f, f, 0.2, 0.35, i * 0.18));
    }

    function cardBurn() {
        // Fire crackle
        playNoise(0.5, 0.6, 800);
        playOsc('sawtooth', 200, 50, 0.5, 0.3);
    }

    function suicidePact() {
        // Six bullets loading — rapid clicks
        for (let i = 0; i < 6; i++) {
            playNoise(0.03, 0.4, 4000, i * 0.07);
        }
    }

    function escape() {
        // Whoosh out
        playNoise(0.3, 0.4, 6000);
        playOsc('sine', 400, 100, 0.3, 0.2);
    }

    function bloodRitual() {
        // Eerie low drone
        playOsc('sawtooth', 60, 55, 1.0, 0.4);
        playOsc('sine', 180, 90, 0.8, 0.25, 0.1);
    }

    function armorHit() {
        // Metal clank — sharp and short
        playNoise(0.06, 0.7, 4000);
        playOsc('square', 600, 200, 0.1, 0.3);
    }

    function armorGain() {
        // Shield equip — solid metallic tone
        playOsc('square', 400, 600, 0.12, 0.3);
        playOsc('sine', 600, 900, 0.15, 0.2, 0.05);
    }

    return {
        gunShot, gunClick, cardDraw, cardUse, heartLoss,
        cylinder, gameOver, win, cardBurn, suicidePact,
        escape, bloodRitual, armorHit, armorGain
    };
})();
