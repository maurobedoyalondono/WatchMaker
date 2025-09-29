// WATCHMAKER MAIN APP - CLEAN RESTART

import { WatchPhysics } from './physics2.js';
import { WatchRenderer } from './renderer2.js';
import { WATCH_SAMPLES, loadSample } from './samples.js';

class WatchMaker {
    constructor() {
        // Get canvases
        this.dialCanvas = document.getElementById('watchCanvas');
        this.movementCanvas = document.getElementById('movementCanvas');

        // Create physics and renderer
        this.physics = new WatchPhysics();
        this.renderer = new WatchRenderer(this.dialCanvas, this.movementCanvas);

        // Animation state
        this.running = true;
        this.speed = 1;  // Simulation speed multiplier
        this.lastTime = performance.now();

        // Start
        this.init();
    }

    init() {
        this.setupControls();

        // Load default sample (classic)
        this.loadWatchSample('formal');

        this.loop();

        // Hide loading screen
        const loading = document.getElementById('loading');
        if (loading) loading.style.display = 'none';

        console.log('WatchMaker started - Clean implementation');
    }

    setupControls() {
        // Play/Pause buttons
        const playBtn = document.getElementById('play-watch');
        const pauseBtn = document.getElementById('pause-watch');

        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.running = true;
                this.lastTime = performance.now();
                this.loop();
                console.log('Watch started');
            });
        }

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.running = false;
                console.log('Watch paused');
            });
        }

        // Speed controls
        document.querySelectorAll('.speed-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.speed = parseFloat(e.target.dataset.speed);
                // Update active state
                document.querySelectorAll('.speed-button').forEach(b => {
                    b.classList.toggle('active', b === e.target);
                });
                console.log(`Speed set to ${this.speed}x`);
            });
        });

        // Tab controls
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                // Update active button
                document.querySelectorAll('.tab-button').forEach(b => {
                    b.classList.toggle('active', b.dataset.tab === tabName);
                });
                // Show/hide content
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.style.display = 'none';
                });
                const activeTab = document.getElementById(`${tabName}-tab`);
                if (activeTab) activeTab.style.display = 'block';
            });
        });

        // Sample buttons
        document.querySelectorAll('.sample-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sampleName = e.target.closest('.sample-button').dataset.sample;
                this.loadWatchSample(sampleName);
            });
        });
    }

    loop() {
        if (!this.running) return;

        const now = performance.now();
        const dt = Math.min((now - this.lastTime) / 1000, 0.1);  // Cap at 100ms
        this.lastTime = now;

        // Update physics
        const simDt = dt * this.speed;
        this.physics.step(simDt);

        // Get state and render
        const state = this.physics.getState();
        this.renderer.render(state);

        // Update UI measurements
        this.updateMeasurements(state);

        // Continue loop
        requestAnimationFrame(() => this.loop());
    }

    updateMeasurements(state) {
        // Update rate display
        const rateEl = document.getElementById('rate');
        if (rateEl) {
            const rate = state.rate || 0;
            rateEl.textContent = `${rate >= 0 ? '+' : ''}${rate.toFixed(1)} s/d`;
            // Color based on accuracy
            rateEl.className = 'measurement-value';
            if (Math.abs(rate) <= 5) {
                rateEl.classList.add('good');
            } else if (Math.abs(rate) <= 15) {
                rateEl.classList.add('warning');
            } else {
                rateEl.classList.add('error');
            }
        }

        // Update amplitude
        const ampEl = document.getElementById('amplitude');
        if (ampEl) {
            ampEl.textContent = `${state.amplitude.toFixed(0)}°`;
            ampEl.className = 'measurement-value';
            if (state.amplitude >= 250 && state.amplitude <= 310) {
                ampEl.classList.add('good');
            } else if (state.amplitude >= 200 && state.amplitude <= 340) {
                ampEl.classList.add('warning');
            } else {
                ampEl.classList.add('error');
            }
        }

        // Update beat error
        const beatEl = document.getElementById('beat-error');
        if (beatEl) {
            beatEl.textContent = `${state.beatError.toFixed(1)} ms`;
            beatEl.className = 'measurement-value good';
        }

        // Update power reserve
        const powerEl = document.getElementById('power-reserve');
        if (powerEl) {
            powerEl.textContent = `${state.powerReserve.toFixed(0)}h`;
        }

        // Update status indicator
        const statusEl = document.getElementById('status-indicator');
        if (statusEl) {
            statusEl.textContent = this.running ? '● Running' : '● Paused';
            statusEl.style.color = this.running ? '#4caf50' : '#ff9800';
        }
    }

    loadWatchSample(sampleName) {
        // Map sample button names to our sample keys
        const sampleMap = {
            'formal': 'classic',
            'sports': 'sports',
            'basic': 'skeleton',
            'advanced': 'highBeat',
            'starter': 'vintage'
        };

        const mappedName = sampleMap[sampleName] || sampleName;
        const config = loadSample(mappedName);

        if (config) {
            // Pass configuration to physics so it can give it to renderer
            this.physics.setConfig(config);
            this.physics.reset();

            console.log(`Loaded ${WATCH_SAMPLES[mappedName]?.name || mappedName} sample`);
        }
    }
}

// Start app when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.watchmaker = new WatchMaker();
});