// CLEAN WATCH RENDERER - FROM SCRATCH

export class WatchRenderer {
    constructor(dialCanvas, movementCanvas) {
        this.dialCanvas = dialCanvas;
        this.dialCtx = dialCanvas.getContext('2d');
        this.movementCanvas = movementCanvas;
        this.movementCtx = movementCanvas.getContext('2d');

        // Canvas centers
        this.dialCenter = { x: dialCanvas.width / 2, y: dialCanvas.height / 2 };
        this.movementCenter = { x: movementCanvas.width / 2, y: movementCanvas.height / 2 };
    }

    render(state) {
        this.renderDial(state);
        this.renderMovement(state);
    }

    renderDial(state) {
        const ctx = this.dialCtx;
        const center = this.dialCenter;
        const config = state.config || {};
        const dial = config.display?.dial || {};
        const hands = config.display?.hands || {};

        // Clear
        ctx.clearRect(0, 0, this.dialCanvas.width, this.dialCanvas.height);

        // Watch case
        ctx.beginPath();
        ctx.arc(center.x, center.y, 190, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(center.x, center.y, 150, center.x, center.y, 190);
        gradient.addColorStop(0, '#f0f0f0');
        gradient.addColorStop(1, '#cccccc');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Dial face - USE CONFIGURATION COLOR!
        ctx.beginPath();
        ctx.arc(center.x, center.y, 175, 0, Math.PI * 2);

        // Use configured dial color or default white
        const dialColor = dial.color || '#ffffff';
        if (dialColor === 'transparent' || dial.style === 'skeleton') {
            // Skeleton dial - show movement through
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        } else {
            ctx.fillStyle = dialColor;
        }
        ctx.fill();

        // Hour markers and indices based on configuration
        const markerColor = dialColor === '#000000' ? '#ffffff' : '#333';

        // Draw indices based on style
        if (dial.indices === 'roman') {
            // Roman numerals
            const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
            ctx.font = '18px Georgia';
            ctx.fillStyle = markerColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI / 6) - Math.PI / 2;
                const x = center.x + Math.cos(angle) * 140;
                const y = center.y + Math.sin(angle) * 140;
                ctx.fillText(romans[i], x, y);
            }
        } else if (dial.indices === 'numbers') {
            // Regular numbers
            ctx.font = '20px Georgia';
            ctx.fillStyle = markerColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('12', center.x, center.y - 140);
            ctx.fillText('3', center.x + 140, center.y);
            ctx.fillText('6', center.x, center.y + 140);
            ctx.fillText('9', center.x - 140, center.y);

            // Hour markers for other positions
            for (let i = 0; i < 12; i++) {
                if (i % 3 !== 0) {
                    const angle = (i * Math.PI / 6) - Math.PI / 2;
                    const x1 = center.x + Math.cos(angle) * 160;
                    const y1 = center.y + Math.sin(angle) * 160;
                    const x2 = center.x + Math.cos(angle) * 170;
                    const y2 = center.y + Math.sin(angle) * 170;
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.strokeStyle = markerColor;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        } else {
            // Markers only
            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI / 6) - Math.PI / 2;
                const x1 = center.x + Math.cos(angle) * 160;
                const y1 = center.y + Math.sin(angle) * 160;
                const x2 = center.x + Math.cos(angle) * 170;
                const y2 = center.y + Math.sin(angle) * 170;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = markerColor;
                ctx.lineWidth = i % 3 === 0 ? 3 : 1;
                ctx.stroke();
            }
        }

        // HANDS - USE CONFIGURED COLORS!
        const hourColor = hands.hourColor || '#333';
        const minuteColor = hands.minuteColor || '#333';
        const secondColor = hands.secondColor || '#ff0000';

        // Hour hand
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(state.hoursAngle);
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(-8, 0);
        ctx.lineTo(0, -90);
        ctx.lineTo(8, 0);
        ctx.closePath();
        ctx.fillStyle = hourColor;
        ctx.fill();
        ctx.restore();

        // Minute hand
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(state.minutesAngle);
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(-6, 0);
        ctx.lineTo(0, -130);
        ctx.lineTo(6, 0);
        ctx.closePath();
        ctx.fillStyle = minuteColor;
        ctx.fill();
        ctx.restore();

        // Second hand
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(state.secondsAngle);
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(-2, 0);
        ctx.lineTo(0, -140);
        ctx.lineTo(2, 0);
        ctx.closePath();
        ctx.fillStyle = secondColor;
        ctx.fill();
        ctx.restore();

        // Center cap
        ctx.beginPath();
        ctx.arc(center.x, center.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#666';
        ctx.fill();

        // Brand text
        ctx.font = '14px Georgia';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('WATCHMAKER', center.x, center.y - 60);
        ctx.font = '10px Georgia';
        ctx.fillText('SWISS MADE', center.x, center.y + 100);
    }

    renderMovement(state) {
        const ctx = this.movementCtx;
        const center = this.movementCenter;

        // Clear
        ctx.clearRect(0, 0, this.movementCanvas.width, this.movementCanvas.height);

        // Movement plate
        ctx.beginPath();
        ctx.arc(center.x, center.y, 190, 0, Math.PI * 2);
        ctx.fillStyle = '#e8e8e8';
        ctx.fill();
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.stroke();

        // PROPER MOVEMENT LAYOUT - Components must MESH!
        // Power flows: Barrel -> Center -> Third -> Fourth -> Escape -> Balance

        // 1. BARREL with mainspring (large, left side)
        const barrel = {
            x: center.x - 70,
            y: center.y + 20,
            r: 50,
            teeth: 120,
            pinion: 0  // No pinion - drives with main gear
        };

        // 2. CENTER WHEEL (at center, meshes with barrel)
        const centerWheel = {
            x: center.x,
            y: center.y,
            r: 35,
            teeth: 80,
            pinionR: 8,
            pinionTeeth: 10
        };
        // Position so CENTER PINION meshes with BARREL
        centerWheel.x = barrel.x + barrel.r + centerWheel.pinionR + 2;

        // 3. THIRD WHEEL (meshes with center wheel)
        const third = {
            x: 0,
            y: 0,
            r: 30,
            teeth: 75,
            pinionR: 7,
            pinionTeeth: 10
        };
        // Position so THIRD PINION meshes with CENTER WHEEL
        const dist3 = centerWheel.r + third.pinionR + 2;
        third.x = centerWheel.x + dist3 * 0.8;
        third.y = centerWheel.y + dist3 * 0.6;

        // 4. FOURTH WHEEL (seconds hand, meshes with third)
        const fourth = {
            x: 0,
            y: 0,
            r: 28,
            teeth: 70,
            pinionR: 6,
            pinionTeeth: 8
        };
        // Position so FOURTH PINION meshes with THIRD WHEEL
        const dist4 = third.r + fourth.pinionR + 2;
        fourth.x = third.x - dist4 * 0.2;
        fourth.y = third.y + dist4 * 0.98;

        // 5. ESCAPE WHEEL (meshes with fourth wheel)
        const escape = {
            x: 0,
            y: 0,
            r: 20,
            teeth: 15
        };
        // Position so ESCAPE meshes with FOURTH WHEEL
        const dist5 = fourth.r + escape.r + 2;
        escape.x = fourth.x - dist5 * 0.9;
        escape.y = fourth.y - dist5 * 0.4;

        // 6. PALLET FORK (interacts with escape wheel)
        const pallet = {
            x: escape.x - 5,
            y: escape.y - 30,
            length: 35
        };

        // 7. BALANCE WHEEL (regulated by pallet)
        const balance = {
            x: pallet.x,
            y: pallet.y - 50,
            r: 40
        };

        const components = { barrel, center: centerWheel, third, fourth, escape, pallet, balance };

        // Draw power flow lines to show connections
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);

        // Barrel to Center
        ctx.beginPath();
        ctx.moveTo(components.barrel.x + components.barrel.r, components.barrel.y);
        ctx.lineTo(components.center.x - components.center.pinionR, components.center.y);
        ctx.stroke();

        // Center to Third
        ctx.beginPath();
        ctx.moveTo(components.center.x + components.center.r * 0.8, components.center.y + components.center.r * 0.6);
        ctx.lineTo(components.third.x - components.third.pinionR, components.third.y);
        ctx.stroke();

        // Third to Fourth
        ctx.beginPath();
        ctx.moveTo(components.third.x, components.third.y + components.third.r);
        ctx.lineTo(components.fourth.x, components.fourth.y - components.fourth.pinionR);
        ctx.stroke();

        // Fourth to Escape
        ctx.beginPath();
        ctx.moveTo(components.fourth.x - components.fourth.r * 0.7, components.fourth.y);
        ctx.lineTo(components.escape.x + components.escape.r * 0.7, components.escape.y);
        ctx.stroke();

        ctx.setLineDash([]);  // Reset

        // Draw mainspring barrel
        this.drawWheel(ctx, components.barrel, state.barrelAngle, '#d4af37', components.barrel.teeth);
        // Draw mainspring inside
        ctx.save();
        ctx.translate(components.barrel.x, components.barrel.y);
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const turns = state.mainspringTurns || 8;
        for (let t = 0; t < turns * Math.PI; t += 0.1) {
            const r = 50 - (t / (turns * Math.PI)) * 35;
            const x = Math.cos(t) * r;
            const y = Math.sin(t) * r;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Draw center wheel with pinion
        this.drawWheelWithPinion(ctx, components.center, state.centerWheelAngle, '#c0c0c0');

        // Draw third wheel with pinion
        this.drawWheelWithPinion(ctx, components.third, state.thirdWheelAngle, '#c0c0c0');

        // Draw fourth wheel with pinion
        this.drawWheelWithPinion(ctx, components.fourth, state.fourthWheelAngle, '#c0c0c0');

        // Draw escape wheel
        this.drawEscapeWheel(ctx, components.escape, state.escapeWheelAngle);

        // Draw pallet fork - oscillates with balance
        const palletAngle = Math.sin(state.balanceAngle || 0) * 0.15;
        this.drawPalletFork(ctx, components.pallet, palletAngle);

        // Draw balance wheel
        this.drawBalance(ctx, components.balance, state.balanceAngle);

        // Draw jewels
        for (let comp of Object.values(components)) {
            this.drawJewel(ctx, comp.x, comp.y);
        }

        // Labels
        ctx.font = '10px Arial';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('BARREL', components.barrel.x, components.barrel.y + components.barrel.r + 15);
        ctx.fillText('CENTER', components.center.x, components.center.y + components.center.r + 15);
        ctx.fillText('THIRD', components.third.x, components.third.y + components.third.r + 15);
        ctx.fillText('FOURTH', components.fourth.x, components.fourth.y + components.fourth.r + 15);
        ctx.fillText('ESCAPE', components.escape.x, components.escape.y + components.escape.r + 15);
        ctx.fillText('PALLET', components.pallet.x, components.pallet.y + 35);
        ctx.fillText('BALANCE', components.balance.x, components.balance.y - components.balance.r - 15);
    }

    drawWheel(ctx, pos, angle, color, teeth) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Wheel body - lighter so spokes show better
        ctx.beginPath();
        ctx.arc(0, 0, pos.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Teeth - make them bigger and more visible
        ctx.fillStyle = '#666';
        const toothCount = teeth || 60;
        for (let i = 0; i < toothCount; i++) {
            const a = (i * Math.PI * 2) / toothCount;
            ctx.save();
            ctx.rotate(a);
            ctx.fillRect(pos.r - 3, -2, 5, 4);
            ctx.restore();
        }

        // PROMINENT SPOKES - so you can see rotation clearly!
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate(i * Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 8);
            ctx.lineTo(0, pos.r - 5);
            ctx.stroke();
            ctx.restore();
        }

        // Add a marker dot to make rotation obvious
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(pos.r * 0.6, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        // Center hub
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#444';
        ctx.fill();
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    drawEscapeWheel(ctx, pos, angle) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Escape wheel with club teeth
        ctx.fillStyle = '#d4af37';
        ctx.strokeStyle = '#d4af37';

        for (let i = 0; i < 15; i++) {
            const a = (i * Math.PI * 2) / 15;
            ctx.save();
            ctx.rotate(a);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(pos.r * 0.8, -2);
            ctx.lineTo(pos.r, 0);
            ctx.lineTo(pos.r * 0.8, 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Center
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#888';
        ctx.fill();

        ctx.restore();
    }

    drawBalance(ctx, pos, angle) {
        ctx.save();
        ctx.translate(pos.x, pos.y);

        // Hairspring (doesn't rotate)
        ctx.strokeStyle = '#4169e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let t = 0; t < 4 * Math.PI; t += 0.1) {
            const r = t * 2.5;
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
        ctx.arc(0, 0, pos.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Spokes
        for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI * 2) / 3;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = '#d4af37';
            ctx.fillRect(-2, 0, 4, pos.r);
            ctx.restore();
        }

        // Timing weights
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI * 2) / 8;
            const x = Math.cos(a) * pos.r;
            const y = Math.sin(a) * pos.r;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();
        }

        // Center
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#666';
        ctx.fill();

        ctx.restore();
    }

    drawJewel(ctx, x, y) {
        ctx.save();
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 3);
        gradient.addColorStop(0, '#ff69b4');
        gradient.addColorStop(1, '#dc143c');
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.restore();
    }

    drawPalletFork(ctx, pos, angle) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Fork lever
        ctx.fillStyle = '#888';
        ctx.fillRect(-3, -pos.length/2, 6, pos.length);

        // Pallet stones (ruby red)
        ctx.fillStyle = '#dc143c';
        // Entry pallet
        ctx.beginPath();
        ctx.arc(-8, -pos.length/2 + 5, 4, 0, Math.PI * 2);
        ctx.fill();
        // Exit pallet
        ctx.beginPath();
        ctx.arc(8, pos.length/2 - 5, 4, 0, Math.PI * 2);
        ctx.fill();

        // Fork end (to catch impulse pin)
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-8, -2);
        ctx.lineTo(0, -8);
        ctx.lineTo(8, -2);
        ctx.stroke();

        // Pivot point
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#444';
        ctx.fill();

        ctx.restore();
    }

    drawWheelWithPinion(ctx, wheel, angle, color) {
        ctx.save();
        ctx.translate(wheel.x, wheel.y);
        ctx.rotate(angle);

        // Draw pinion first (underneath)
        if (wheel.pinionR) {
            ctx.beginPath();
            ctx.arc(0, 0, wheel.pinionR, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();
            ctx.strokeStyle = '#444';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Pinion teeth
            for (let i = 0; i < wheel.pinionTeeth; i++) {
                const a = (i * Math.PI * 2) / wheel.pinionTeeth;
                ctx.save();
                ctx.rotate(a);
                ctx.fillStyle = '#666';
                ctx.fillRect(wheel.pinionR - 2, -1, 3, 2);
                ctx.restore();
            }
        }

        // Draw main wheel
        ctx.beginPath();
        ctx.arc(0, 0, wheel.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Wheel teeth
        ctx.fillStyle = '#666';
        for (let i = 0; i < wheel.teeth; i++) {
            const a = (i * Math.PI * 2) / wheel.teeth;
            ctx.save();
            ctx.rotate(a);
            ctx.fillRect(wheel.r - 3, -2, 5, 4);
            ctx.restore();
        }

        // Spokes to see rotation
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate(i * Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, wheel.pinionR ? wheel.pinionR + 2 : 5);
            ctx.lineTo(0, wheel.r - 5);
            ctx.stroke();
            ctx.restore();
        }

        // Rotation indicator dot
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(wheel.r * 0.6, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}