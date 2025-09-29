// Proper mechanical watch movement renderer
export class MovementRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
    }

    render(physics, watch) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Base plate
        this.drawBasePlate();

        // Draw complete gear train
        this.drawGearTrain(physics, watch);

        // Labels
        this.drawLabels();
    }

    drawBasePlate() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, 190
        );
        gradient.addColorStop(0, '#f5f5f5');
        gradient.addColorStop(1, '#d0d0d0');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 190, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }

    drawGearTrain(physics, watch) {
        const state = physics?.state || {};

        // Check what components are configured
        const hasMainspring = watch?.mainspring;
        const hasBalance = watch?.balance;
        const hasEscapement = watch?.escapement;
        const hasGearTrain = watch?.gearTrain;

        // REAL GEAR TRAIN WITH PROPER MESHING
        // Each position calculated so gears actually touch!

        // Scale up to use full canvas (400x400)
        // 1. MAINSPRING BARREL - largest, on the left
        const barrel = {
            x: this.centerX - 100,
            y: this.centerY,
            radius: 75,
            teeth: 180
        };

        // 2. CENTER WHEEL - its pinion meshes with barrel
        const center = {
            x: this.centerX,
            y: this.centerY,
            radius: 55,
            pinionRadius: 10,
            teeth: 80,
            pinionTeeth: 10
        };
        // Position center so its PINION touches barrel
        // Distance = barrel.radius + center.pinionRadius
        center.x = barrel.x + barrel.radius + center.pinionRadius + 3; // +3 for visual clearance

        // 3. THIRD WHEEL - its pinion meshes with center WHEEL
        const third = {
            x: 0,
            y: 0,
            radius: 45,
            pinionRadius: 7,
            teeth: 75,
            pinionTeeth: 10
        };
        // Position third so its PINION touches center WHEEL
        // Distance = center.radius + third.pinionRadius
        const centerToThirdDist = center.radius + third.pinionRadius + 3;
        third.x = center.x + centerToThirdDist * 0.7;
        third.y = center.y + centerToThirdDist * 0.7;

        // 4. FOURTH WHEEL - its pinion meshes with third WHEEL
        const fourth = {
            x: 0,
            y: 0,
            radius: 38,
            pinionRadius: 6,
            teeth: 70,
            pinionTeeth: 8
        };
        // Position fourth so its PINION touches third WHEEL
        const thirdToFourthDist = third.radius + fourth.pinionRadius + 3;
        fourth.x = third.x - thirdToFourthDist * 0.5;
        fourth.y = third.y + thirdToFourthDist * 0.86;

        // 5. ESCAPE WHEEL - meshes with fourth WHEEL
        const escape = {
            x: 0,
            y: 0,
            radius: 25,
            pinionRadius: 4,
            teeth: 15
        };
        // Position escape so it touches fourth WHEEL
        const fourthToEscapeDist = fourth.radius + escape.radius + 3;
        escape.x = fourth.x - fourthToEscapeDist * 0.9;
        escape.y = fourth.y - fourthToEscapeDist * 0.4;

        // 6. PALLET FORK - engages escape wheel teeth
        const pallet = {
            x: escape.x - 8,
            y: escape.y - 35,
            length: 50
        };

        // 7. BALANCE WHEEL - at top, connected to pallet via impulse pin
        const balance = {
            x: pallet.x - 15,
            y: pallet.y - 70,
            radius: 55
        };

        // NOW DRAW WITH PROPER PHYSICS-BASED ROTATION
        // ALL components use actual physics state!

        // Barrel - uses physics state
        this.drawBarrel(barrel, state.mainspringTurns || 8, state.barrelAngle || 0);

        // Center wheel - uses physics state
        this.drawWheel(center, state.centerWheelAngle || 0, '#b0b0b0');

        // Third wheel - uses physics state
        this.drawWheel(third, state.thirdWheelAngle || 0, '#b0b0b0');

        // Fourth wheel - uses physics state
        this.drawWheel(fourth, state.fourthWheelAngle || 0, '#b0b0b0');

        // Escape wheel - uses physics state
        this.drawEscapeWheel(escape, state.escapeWheelAngle || 0);

        // Pallet fork - oscillates with balance
        const palletAngle = Math.sin(state.balanceAngle || 0) * 0.3;
        this.drawPalletFork(pallet, palletAngle);

        // Balance wheel - uses actual physics oscillation
        this.drawBalance(balance, state.balanceAngle || 0);

        // Draw jewels at pivots
        this.drawJewel(barrel.x, barrel.y);
        this.drawJewel(center.x, center.y);
        this.drawJewel(third.x, third.y);
        this.drawJewel(fourth.x, fourth.y);
        this.drawJewel(escape.x, escape.y);
        this.drawJewel(balance.x, balance.y);
    }

    drawBarrel(barrel, turns, angle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(barrel.x, barrel.y);
        ctx.rotate(angle);

        // Barrel drum
        ctx.beginPath();
        ctx.arc(0, 0, barrel.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#d4af37';
        ctx.fill();
        ctx.strokeStyle = '#8b6914';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Teeth
        const toothCount = barrel.teeth;
        const toothAngle = (Math.PI * 2) / toothCount;
        ctx.fillStyle = '#d4af37';

        for (let i = 0; i < toothCount; i++) {
            const a = i * toothAngle;
            ctx.save();
            ctx.rotate(a);
            ctx.fillRect(barrel.radius - 2, -1.5, 4, 3);
            ctx.restore();
        }

        // Mainspring coil
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const maxRadius = barrel.radius * 0.8;
        for (let t = 0; t < turns * Math.PI; t += 0.1) {
            const r = maxRadius - (t / (turns * Math.PI)) * (maxRadius - 10);
            const x = Math.cos(t) * r;
            const y = Math.sin(t) * r;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Center arbor
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#888';
        ctx.fill();

        ctx.restore();
    }

    drawWheel(wheel, angle, color) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(wheel.x, wheel.y);
        ctx.rotate(angle);

        // Draw pinion FIRST (underneath)
        if (wheel.pinionRadius) {
            ctx.beginPath();
            ctx.arc(0, 0, wheel.pinionRadius + 2, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();

            // Pinion teeth - must be visible!
            ctx.fillStyle = '#888';
            const pinionToothAngle = (Math.PI * 2) / wheel.pinionTeeth;
            for (let i = 0; i < wheel.pinionTeeth; i++) {
                const a = i * pinionToothAngle;
                ctx.save();
                ctx.rotate(a);
                ctx.fillRect(wheel.pinionRadius, -1, 3, 2);
                ctx.restore();
            }
        }

        // Main wheel on top
        ctx.beginPath();
        ctx.arc(0, 0, wheel.radius, 0, Math.PI * 2);
        ctx.fillStyle = color || '#c0c0c0';
        ctx.fill();
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Teeth on main wheel
        ctx.fillStyle = color || '#c0c0c0';
        const toothCount = wheel.teeth;
        const toothAngle = (Math.PI * 2) / toothCount;

        for (let i = 0; i < toothCount; i++) {
            const a = i * toothAngle;
            ctx.save();
            ctx.rotate(a);
            ctx.fillRect(wheel.radius - 2, -1.5, 4, 3);
            ctx.restore();
        }

        // Spokes (cutouts to show pinion underneath)
        ctx.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI/4;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * wheel.radius * 0.5,
                   Math.sin(a) * wheel.radius * 0.5,
                   wheel.radius * 0.15, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        // Rim around spokes
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI/4;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * wheel.radius * 0.5,
                   Math.sin(a) * wheel.radius * 0.5,
                   wheel.radius * 0.15, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Center pivot
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#333';
        ctx.fill();

        ctx.restore();
    }

    drawEscapeWheel(escape, angle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(escape.x, escape.y);
        ctx.rotate(angle);

        // Special escape wheel design
        ctx.strokeStyle = '#d4af37';
        ctx.fillStyle = '#d4af37';
        ctx.lineWidth = 2;

        // Club-tooth escape wheel
        for (let i = 0; i < escape.teeth; i++) {
            const a = (i * Math.PI * 2) / escape.teeth;
            ctx.save();
            ctx.rotate(a);

            // Draw club-shaped tooth
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(escape.radius * 0.7, -2);
            ctx.lineTo(escape.radius, -1);
            ctx.lineTo(escape.radius, 1);
            ctx.lineTo(escape.radius * 0.7, 2);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }

        // Center
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#888';
        ctx.fill();

        ctx.restore();
    }

    drawPalletFork(pallet, angle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(pallet.x, pallet.y);
        ctx.rotate(angle);

        // Fork lever
        ctx.fillStyle = '#888';
        ctx.fillRect(-2, -pallet.length/2, 4, pallet.length);

        // Pallet stones (entry and exit)
        ctx.fillStyle = '#dc143c';
        ctx.fillRect(-6, -pallet.length/2, 4, 6);
        ctx.fillRect(2, pallet.length/2 - 6, 4, 6);

        // Fork (for impulse pin)
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, -8);
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 8);
        ctx.stroke();

        // Pivot
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#444';
        ctx.fill();

        ctx.restore();
    }

    drawBalance(balance, angle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(balance.x, balance.y);

        // Hairspring (doesn't rotate)
        ctx.strokeStyle = '#4169e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let t = 0; t < 5 * Math.PI; t += 0.05) {
            const r = t * 3;
            const x = Math.cos(t) * r;
            const y = Math.sin(t) * r;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Balance wheel (rotates)
        ctx.rotate(angle);

        // Rim
        ctx.beginPath();
        ctx.arc(0, 0, balance.radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Spokes
        for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI * 2) / 3;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = '#d4af37';
            ctx.fillRect(-2, 0, 4, balance.radius);
            ctx.restore();
        }

        // Timing screws
        for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI * 2) / 12;
            const x = Math.cos(a) * balance.radius;
            const y = Math.sin(a) * balance.radius;
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#4169e1';
            ctx.fill();
        }

        // Center
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#666';
        ctx.fill();

        ctx.restore();
    }

    drawJewel(x, y) {
        const ctx = this.ctx;
        ctx.save();

        // Ruby jewel
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 4);
        gradient.addColorStop(0, '#ff69b4');
        gradient.addColorStop(1, '#8b0000');

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Highlight
        ctx.beginPath();
        ctx.arc(x - 1, y - 1, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();

        ctx.restore();
    }

    drawLabels() {
        const ctx = this.ctx;
        ctx.font = '9px Georgia';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('21 JEWELS • SWISS MADE', this.centerX, this.centerY + 175);
    }
}