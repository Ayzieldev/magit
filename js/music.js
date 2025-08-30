// Background Music Controller
// - Injects a hidden <audio> element that plays background music
// - Adds a floating controller at bottom-right with play/pause, mute, and volume
// - Persists state (isPlaying, volume, muted) in localStorage across pages

(function(){
    const STORAGE_KEY = 'starMusicState';
    const STATE_VERSION = 2;
    const AUDIO_SRC = 'assets/music/background-music.mp3';

    function getSavedState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) { return null; }
    }

    function saveState(state) {
        const withVersion = Object.assign({ version: STATE_VERSION }, state);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(withVersion)); } catch(e) {}
    }

    function createAudio() {
        const audio = document.createElement('audio');
        audio.src = AUDIO_SRC;
        audio.loop = true;
        audio.autoplay = true;
        audio.preload = 'auto';
        audio.setAttribute('aria-hidden', 'true');
        audio.style.display = 'none';
        return audio;
    }

    function createController() {
        const wrapper = document.createElement('div');
        wrapper.className = 'music-controller';
        wrapper.setAttribute('role', 'group');
        wrapper.setAttribute('aria-label', 'Background music controls');

        const playBtn = document.createElement('button');
        playBtn.className = 'music-btn play';
        playBtn.title = 'Play/Pause';
        playBtn.setAttribute('aria-label', 'Play or pause background music');
        playBtn.innerHTML = '▶';

        const muteBtn = document.createElement('button');
        muteBtn.className = 'music-btn mute';
        muteBtn.title = 'Mute/Unmute';
        muteBtn.setAttribute('aria-label', 'Mute or unmute background music');
        muteBtn.innerHTML = '🔊';

        const volume = document.createElement('input');
        volume.type = 'range';
        volume.min = '0';
        volume.max = '1';
        volume.step = '0.01';
        volume.className = 'music-volume';
        volume.setAttribute('aria-label', 'Background music volume');

        wrapper.appendChild(playBtn);
        wrapper.appendChild(muteBtn);
        wrapper.appendChild(volume);
        return { wrapper, playBtn, muteBtn, volume };
    }

    function updateButtonsUI(isPlaying, muted, playBtn, muteBtn) {
        playBtn.innerHTML = isPlaying ? '⏸' : '▶';
        muteBtn.innerHTML = muted ? '🔇' : '🔊';
    }

    function setup() {
        const saved = getSavedState();
        const audio = createAudio();
        document.body.appendChild(audio);

        const { wrapper, playBtn, muteBtn, volume } = createController();
        document.body.appendChild(wrapper);

        // Initialize from saved state, with versioning to ensure fresh autoplay default
        const isFreshState = !saved || saved.version !== STATE_VERSION;
        let isPlaying = isFreshState ? true : !!saved.isPlaying;
        let vol = isFreshState ? 0.5 : (typeof saved.volume === 'number' ? saved.volume : 0.5);
        let muted = isFreshState ? false : !!saved.muted;

        audio.volume = vol;
        audio.muted = muted;
        volume.value = String(vol);
        updateButtonsUI(isPlaying, muted, playBtn, muteBtn);

        // Due to autoplay policies, do not auto-play with sound. Resume only if user previously opted-in.
        if (isPlaying) {
            audio.play().then(function(){
                // Playing with sound succeeded
                saveState({ isPlaying: true, volume: audio.volume, muted: audio.muted });
                updateButtonsUI(true, audio.muted, playBtn, muteBtn);
            }).catch(function(){
                // Fallback: try muted autoplay (commonly allowed)
                const prevMuted = audio.muted;
                audio.muted = true;
                audio.play().then(function(){
                    saveState({ isPlaying: true, volume: audio.volume, muted: true });
                    updateButtonsUI(true, true, playBtn, muteBtn);
                }).catch(function(){
                    // Autoplay fully blocked; remain paused
                    isPlaying = false;
                    audio.muted = prevMuted;
                    saveState({ isPlaying: false, volume: audio.volume, muted: audio.muted });
                    updateButtonsUI(false, audio.muted, playBtn, muteBtn);
                });
            });
        }

        // Retry when page becomes visible again (sometimes helps after initial navigation)
        document.addEventListener('visibilitychange', function(){
            if (document.visibilityState === 'visible' && isPlaying && audio.paused) {
                audio.play().catch(function(){ /* ignore */ });
            }
        });

        // On first user interaction, try to start with sound if not already playing
        const resumeOnFirstInteraction = function(){
            if (audio.paused) {
                audio.muted = false;
                audio.play().then(function(){
                    isPlaying = true;
                    saveState({ isPlaying: true, volume: audio.volume, muted: audio.muted });
                    updateButtonsUI(true, audio.muted, playBtn, muteBtn);
                }).catch(function(){ /* ignore */ });
            }
            document.removeEventListener('pointerdown', resumeOnFirstInteraction);
            document.removeEventListener('keydown', resumeOnFirstInteraction);
            document.removeEventListener('click', resumeOnFirstInteraction);
        };
        document.addEventListener('pointerdown', resumeOnFirstInteraction, { once: true });
        document.addEventListener('keydown', resumeOnFirstInteraction, { once: true });
        document.addEventListener('click', resumeOnFirstInteraction, { once: true });

        playBtn.addEventListener('click', function(){
            if (audio.paused) {
                audio.play().then(function(){
                    isPlaying = true;
                    updateButtonsUI(isPlaying, audio.muted, playBtn, muteBtn);
                    saveState({ isPlaying, volume: audio.volume, muted: audio.muted });
                }).catch(function(){ /* ignore */ });
            } else {
                audio.pause();
                isPlaying = false;
                updateButtonsUI(isPlaying, audio.muted, playBtn, muteBtn);
                saveState({ isPlaying, volume: audio.volume, muted: audio.muted });
            }
        });

        muteBtn.addEventListener('click', function(){
            audio.muted = !audio.muted;
            updateButtonsUI(!audio.paused, audio.muted, playBtn, muteBtn);
            saveState({ isPlaying: !audio.paused, volume: audio.volume, muted: audio.muted });
        });

        volume.addEventListener('input', function(){
            const v = parseFloat(volume.value);
            if (!Number.isNaN(v)) {
                audio.volume = v;
                saveState({ isPlaying: !audio.paused, volume: audio.volume, muted: audio.muted });
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();


