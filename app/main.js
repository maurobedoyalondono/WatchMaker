import { Physics } from './engine/physics.js';
import { Renderer } from './render/renderer.js';
import { MovementRenderer } from './render/movement.js';
import { Watch } from './api/watch.js';
import { samples } from './data/samples.js';
import { Console } from './api/console.js';

class WatchMaker {
    constructor() {
        this.canvas = document.getElementById('watchCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.movementCanvas = document.getElementById('movementCanvas');
        this.movementCtx = this.movementCanvas.getContext('2d');
        this.physics = new Physics();
        this.renderer = new Renderer(this.canvas);
        this.movementRenderer = new MovementRenderer(this.movementCanvas);
        this.console = new Console(document.getElementById('console'));

        this.speed = 1;
        this.running = false;
        this.lastTime = 0;

        this.timingSession = null;

        this.init();
    }

    init() {
        this.setupUI();
        this.loadDefaultSample();

        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
        }, 500);

        this.console.log('WatchMaker initialized', 'success');
        this.updateStatus('running');
        this.start();
    }

    setupUI() {
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        document.querySelectorAll('.speed-button').forEach(btn => {
            btn.addEventListener('click', (e) => this.setSpeed(parseFloat(e.target.dataset.speed)));
        });

        document.querySelectorAll('.sample-button').forEach(btn => {
            btn.addEventListener('click', (e) => this.loadSample(e.target.closest('.sample-button').dataset.sample));
        });

        // Play/Pause controls
        document.getElementById('play-watch').addEventListener('click', () => {
            if (!this.running) {
                this.running = true;
                this.lastTime = performance.now(); // Reset time reference
                this.loop(); // Restart the animation loop
                this.console.log('Watch started', 'success');
                this.updateStatus('running');
            }
        });

        document.getElementById('pause-watch').addEventListener('click', () => {
            this.running = false;
            this.console.log('Watch paused');
            this.updateStatus('paused');
        });

        document.getElementById('start-timing').addEventListener('click', () => this.startTiming());
        document.getElementById('stop-timing').addEventListener('click', () => this.stopTiming());
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });

        const tabContent = document.getElementById(`${tabName}-tab`);
        if (tabContent) {
            tabContent.style.display = 'block';
        }
    }

    setSpeed(speed) {
        this.speed = speed;

        document.querySelectorAll('.speed-button').forEach(btn => {
            btn.classList.toggle('active', parseFloat(btn.dataset.speed) === speed);
        });

        this.console.log(`Simulation speed: ${speed}×`);
    }

    loadSample(sampleName) {
        const sample = samples[sampleName];
        if (!sample) {
            this.console.log(`Sample ${sampleName} not found`, 'error');
            return;
        }

        this.console.log(`Loading ${sample.name}...`);

        try {
            const watch = Watch.configure(sample.config);
            watch.physics = this.physics;  // Connect physics
            this.physics.setWatch(watch);
            this.renderer.setWatch(watch);

            // Make sure it's running
            this.running = true;

            this.console.log(`${sample.name} loaded successfully`, 'success');
            this.console.log(`Watch is running at ${this.speed}× speed`);

            if (sample.description) {
                this.console.log(sample.description);
            }
        } catch (error) {
            this.console.log(`Error loading sample: ${error.message}`, 'error');
        }
    }

    loadDefaultSample() {
        this.loadSample('formal');
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        this.loop();
    }

    pause() {
        this.running = false;
    }

    loop() {
        if (!this.running) {
            // Stop the animation loop when paused
            return;
        }

        const currentTime = performance.now();
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1); // Cap delta to prevent jumps
        this.lastTime = currentTime;

        const simDelta = deltaTime * this.speed;

        if (this.physics && this.physics.watch) {
            this.physics.update(simDelta);
            this.renderer.render(this.physics.watch);
            this.movementRenderer.render(this.physics, this.physics.watch);
            this.updateMovementLabels();
            this.updateMeasurements();
        }

        // Continue the loop
        requestAnimationFrame(() => this.loop());
    }

    updateMeasurements() {
        if (!this.physics.watch) return;

        const measurements = this.physics.getMeasurements();

        document.getElementById('rate').textContent =
            `${measurements.rate >= 0 ? '+' : ''}${measurements.rate.toFixed(1)} s/d`;

        document.getElementById('amplitude').textContent =
            `${measurements.amplitude.toFixed(0)}°`;

        document.getElementById('beat-error').textContent =
            `${measurements.beatError.toFixed(1)} ms`;

        document.getElementById('power-reserve').textContent =
            `${measurements.powerReserve.toFixed(0)}h`;

        this.updateMeasurementClasses(measurements);
    }

    updateMeasurementClasses(measurements) {
        const rateEl = document.getElementById('rate');
        rateEl.className = 'measurement-value';
        if (Math.abs(measurements.rate) <= 5) {
            rateEl.classList.add('good');
        } else if (Math.abs(measurements.rate) <= 15) {
            rateEl.classList.add('warning');
        } else {
            rateEl.classList.add('error');
        }

        const ampEl = document.getElementById('amplitude');
        ampEl.className = 'measurement-value';
        if (measurements.amplitude >= 250 && measurements.amplitude <= 310) {
            ampEl.classList.add('good');
        } else if (measurements.amplitude >= 220 || measurements.amplitude <= 330) {
            ampEl.classList.add('warning');
        } else {
            ampEl.classList.add('error');
        }

        const beatEl = document.getElementById('beat-error');
        beatEl.className = 'measurement-value';
        if (measurements.beatError <= 0.5) {
            beatEl.classList.add('good');
        } else if (measurements.beatError <= 1.0) {
            beatEl.classList.add('warning');
        } else {
            beatEl.classList.add('error');
        }
    }

    startTiming() {
        this.timingSession = {
            startReal: performance.now(),
            startSim: this.physics.watch ? this.physics.getTime() : 0
        };

        document.getElementById('start-timing').disabled = true;
        document.getElementById('stop-timing').disabled = false;

        this.console.log('Timing started - click Stop when your watch second hand completes 60 seconds');
    }

    stopTiming() {
        if (!this.timingSession) return;

        const realElapsed = (performance.now() - this.timingSession.startReal) / 1000;
        const simElapsed = this.physics.getTime() - this.timingSession.startSim;
        const difference = simElapsed - realElapsed;
        const dailyError = (difference / realElapsed) * 86400;

        const resultDiv = document.getElementById('timing-result');
        resultDiv.innerHTML = `
            <div>Real time: ${realElapsed.toFixed(1)}s</div>
            <div>Watch time: ${simElapsed.toFixed(1)}s</div>
            <div>Difference: ${difference >= 0 ? '+' : ''}${difference.toFixed(2)}s</div>
            <div><strong>Daily error: ${dailyError >= 0 ? '+' : ''}${dailyError.toFixed(1)} s/day</strong></div>
        `;
        resultDiv.classList.add('show');

        document.getElementById('start-timing').disabled = false;
        document.getElementById('stop-timing').disabled = true;

        this.console.log(`Timing complete: ${dailyError >= 0 ? '+' : ''}${dailyError.toFixed(1)} s/day`);

        this.timingSession = null;
    }

    updateStatus(status) {
        const indicator = document.getElementById('status-indicator');
        if (indicator) {
            if (status === 'running') {
                indicator.textContent = '● Running';
                indicator.style.color = '#4caf50';
            } else {
                indicator.textContent = '● Paused';
                indicator.style.color = '#ff9800';
            }
        }
    }

    updateMovementLabels() {
        const labelsDiv = document.getElementById('movement-labels');
        if (!labelsDiv || labelsDiv.children.length > 0) return;

        // Add labels once
        const labels = [
            { text: 'Mainspring Barrel', x: 50, y: 200 },
            { text: 'Center Wheel', x: 320, y: 200 },
            { text: 'Third Wheel', x: 340, y: 240 },
            { text: 'Fourth Wheel', x: 320, y: 290 },
            { text: 'Escape Wheel', x: 50, y: 290 },
            { text: 'Pallet Fork', x: 50, y: 250 },
            { text: 'Balance Wheel', x: 320, y: 110 }
        ];

        labels.forEach(label => {
            const div = document.createElement('div');
            div.style.position = 'absolute';
            div.style.left = label.x + 'px';
            div.style.top = label.y + 'px';
            div.style.fontSize = '10px';
            div.style.color = '#666';
            div.style.fontFamily = 'Arial, sans-serif';
            div.textContent = label.text;
            labelsDiv.appendChild(div);
        });
    }










    drawBarrel(ctx, x, y, radius, turns) {
        ctx.save();
        ctx.translate(x, y);

        // Rotate barrel slowly based on turns
        ctx.rotate(-(turns || 8) * Math.PI / 10);

        // Barrel drum - large and prominent
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius);
        gradient.addColorStop(0, '#f0f0f0');
        gradient.addColorStop(0.5, '#d0d0d0');
        gradient.addColorStop(1, '#999');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Barrel teeth on outer edge
        const teeth = 80;
        for (let i = 0; i < teeth; i++) {
            const angle = (i * 2 * Math.PI) / teeth;
            ctx.save();
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.rect(radius - 3, -1, 3, 2);
            ctx.fillStyle = '#777';
            ctx.fill();
            ctx.restore();
        }

        // Mainspring coil visualization
        const maxTurns = this.watch?.mainspring?.maxTurns || 10;
        const fillRatio = (turns || 8) / maxTurns;

        // Outer spring coils
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let t = 0; t < fillRatio * 4 * Math.PI; t += 0.1) {
            const r = radius * 0.8 - t * 3;
            if (r > radius * 0.3) {
                const x = Math.cos(t) * r;
                const y = Math.sin(t) * r;
                if (t === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        // Center arbor with cross
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#666';
        ctx.fill();

        // Arbor cross
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 6);
        ctx.stroke();

        // Power reserve indicator
        ctx.restore();
        ctx.save();
        ctx.font = '8px Arial';
        ctx.fillStyle = '#333';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(fillRatio * 100)}%`, 0, radius + 15);
        ctx.restore();
    }

}

window.WatchMaker = WatchMaker;

document.addEventListener('DOMContentLoaded', () => {
    window.app = new WatchMaker();
});