export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.watch = null;
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        this.radius = 180;
    }

    setWatch(watch) {
        this.watch = watch;
    }

    render(watch) {
        if (!watch) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();

        this.renderCase();

        this.renderDial();

        // Get the current state from physics ONLY
        const state = watch.physics?.state;
        if (state) {
            this.renderHands(state);
        }

        this.renderCrystalReflection();

        this.ctx.restore();
    }


    renderCase() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, this.radius * 0.9,
            this.centerX, this.centerY, this.radius
        );
        gradient.addColorStop(0, '#333');
        gradient.addColorStop(0.5, '#666');
        gradient.addColorStop(1, '#222');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.95, 0, Math.PI * 2);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();
    }

    renderDial() {
        const dialStyle = this.watch?.dial?.style || 'classic';

        if (dialStyle === 'classic' || dialStyle === 'formal') {
            this.renderClassicDial();
        } else if (dialStyle === 'sports') {
            this.renderSportsDial();
        } else if (dialStyle === 'skeleton') {
            this.renderSkeletonDial();
        } else {
            this.renderBasicDial();
        }

        this.renderIndices();

        if (this.watch?.complications?.date) {
            this.renderDateWindow();
        }
    }

    renderClassicDial() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, this.radius * 0.9
        );
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.7, '#f8f8f8');
        gradient.addColorStop(1, '#e0e0e0');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.9, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.renderSunburstPattern();
    }

    renderSportsDial() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, this.radius * 0.9
        );
        gradient.addColorStop(0, '#1a1a1a');
        gradient.addColorStop(0.8, '#000');
        gradient.addColorStop(1, '#111');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.9, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        for (let i = 0; i < 3; i++) {
            const angle = (i * 120 - 90) * Math.PI / 180;
            const x = this.centerX + Math.cos(angle) * this.radius * 0.5;
            const y = this.centerY + Math.sin(angle) * this.radius * 0.5;

            this.ctx.beginPath();
            this.ctx.arc(x, y, this.radius * 0.15, 0, Math.PI * 2);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }

    renderSkeletonDial() {
        this.ctx.globalAlpha = 0.3;

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.9, 0, Math.PI * 2);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();

        this.ctx.globalAlpha = 1;

        for (let i = 0; i < 8; i++) {
            const angle = (i * 45) * Math.PI / 180;
            const x1 = this.centerX + Math.cos(angle) * this.radius * 0.3;
            const y1 = this.centerY + Math.sin(angle) * this.radius * 0.3;
            const x2 = this.centerX + Math.cos(angle) * this.radius * 0.7;
            const y2 = this.centerY + Math.sin(angle) * this.radius * 0.7;

            this.ctx.beginPath();
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            this.ctx.strokeStyle = '#444';
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        }

        this.renderGears();
    }

    renderBasicDial() {
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.9, 0, Math.PI * 2);
        this.ctx.fillStyle = '#222';
        this.ctx.fill();
    }

    renderSunburstPattern() {
        const lines = 360;
        this.ctx.save();
        this.ctx.globalAlpha = 0.03;

        for (let i = 0; i < lines; i++) {
            const angle = (i / lines) * Math.PI * 2;
            const intensity = 0.5 + 0.5 * Math.sin(angle * 20);

            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.lineTo(
                this.centerX + Math.cos(angle) * this.radius * 0.9,
                this.centerY + Math.sin(angle) * this.radius * 0.9
            );
            this.ctx.strokeStyle = `rgba(0,0,0,${intensity})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    renderGears() {
        const gears = [
            { x: this.centerX, y: this.centerY, radius: 30, teeth: 15 },
            { x: this.centerX + 40, y: this.centerY - 20, radius: 20, teeth: 12 },
            { x: this.centerX - 30, y: this.centerY + 30, radius: 25, teeth: 18 }
        ];

        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 1;

        gears.forEach(gear => {
            this.renderGear(gear.x, gear.y, gear.radius, gear.teeth);
        });
    }

    renderGear(x, y, radius, teeth) {
        const toothHeight = radius * 0.2;
        const toothWidth = (2 * Math.PI) / teeth;

        this.ctx.beginPath();

        for (let i = 0; i < teeth; i++) {
            const angle = i * toothWidth;
            const nextAngle = (i + 1) * toothWidth;

            const x1 = x + Math.cos(angle) * (radius - toothHeight);
            const y1 = y + Math.sin(angle) * (radius - toothHeight);
            const x2 = x + Math.cos(angle + toothWidth * 0.25) * radius;
            const y2 = y + Math.sin(angle + toothWidth * 0.25) * radius;
            const x3 = x + Math.cos(angle + toothWidth * 0.75) * radius;
            const y3 = y + Math.sin(angle + toothWidth * 0.75) * radius;
            const x4 = x + Math.cos(nextAngle) * (radius - toothHeight);
            const y4 = y + Math.sin(nextAngle) * (radius - toothHeight);

            if (i === 0) {
                this.ctx.moveTo(x1, y1);
            }
            this.ctx.lineTo(x2, y2);
            this.ctx.lineTo(x3, y3);
            this.ctx.lineTo(x4, y4);
        }

        this.ctx.closePath();
        this.ctx.stroke();
    }

    renderIndices() {
        const isDark = this.watch?.dial?.style === 'sports' || this.watch?.dial?.style === 'skeleton';
        const indicesType = this.watch?.dial?.indices || 'markers';
        const font = this.watch?.dial?.font || 'serif';

        for (let hour = 1; hour <= 12; hour++) {
            const angle = (hour * 30 - 90) * Math.PI / 180;
            const x = this.centerX + Math.cos(angle) * this.radius * 0.8;
            const y = this.centerY + Math.sin(angle) * this.radius * 0.8;

            if (indicesType === 'numbers') {
                // Render numbers
                this.ctx.save();
                this.ctx.fillStyle = isDark ? '#fff' : '#000';
                this.ctx.font = `bold ${font === 'serif' ? '18px Georgia' : font === 'sans' ? '16px Arial' : '14px Monaco'}`;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';

                // Roman numerals for formal watch
                if (indicesType === 'numbers' && this.watch?.dial?.style === 'formal') {
                    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
                    this.ctx.fillText(romans[hour === 12 ? 0 : hour], x, y);
                } else {
                    this.ctx.fillText(hour.toString(), x, y);
                }
                this.ctx.restore();
            } else if (indicesType === 'dots') {
                // Render dots
                this.ctx.beginPath();
                this.ctx.arc(x, y, hour % 3 === 0 ? 4 : 2, 0, Math.PI * 2);
                this.ctx.fillStyle = isDark ? '#fff' : '#000';
                this.ctx.fill();
            } else {
                // Default markers
                if (hour % 3 === 0) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(
                        this.centerX + Math.cos(angle) * this.radius * 0.85,
                        this.centerY + Math.sin(angle) * this.radius * 0.85
                    );
                    this.ctx.lineTo(
                        this.centerX + Math.cos(angle) * this.radius * 0.75,
                        this.centerY + Math.sin(angle) * this.radius * 0.75
                    );
                    this.ctx.strokeStyle = isDark ? '#fff' : '#000';
                    this.ctx.lineWidth = 3;
                    this.ctx.stroke();
                } else {
                    this.ctx.beginPath();
                    this.ctx.moveTo(
                        this.centerX + Math.cos(angle) * this.radius * 0.85,
                        this.centerY + Math.sin(angle) * this.radius * 0.85
                    );
                    this.ctx.lineTo(
                        this.centerX + Math.cos(angle) * this.radius * 0.78,
                        this.centerY + Math.sin(angle) * this.radius * 0.78
                    );
                    this.ctx.strokeStyle = isDark ? '#aaa' : '#666';
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }

        for (let minute = 0; minute < 60; minute++) {
            if (minute % 5 !== 0) {
                const angle = (minute * 6 - 90) * Math.PI / 180;

                this.ctx.beginPath();
                this.ctx.arc(
                    this.centerX + Math.cos(angle) * this.radius * 0.85,
                    this.centerY + Math.sin(angle) * this.radius * 0.85,
                    1, 0, Math.PI * 2
                );
                this.ctx.fillStyle = isDark ? '#666' : '#ccc';
                this.ctx.fill();
            }
        }
    }

    renderHands(state) {
        const hoursAngle = (state.hoursAngle || 0) - Math.PI / 2;
        const minutesAngle = (state.minutesAngle || 0) - Math.PI / 2;
        const secondsAngle = (state.secondsAngle || 0) - Math.PI / 2;

        this.renderHourHand(hoursAngle);
        this.renderMinuteHand(minutesAngle);
        this.renderSecondHand(secondsAngle);

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 4, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ffd700';
        this.ctx.fill();
    }

    renderHourHand(angle) {
        const handStyle = this.watch?.hands?.style || 'classic';
        const handMaterial = this.watch?.hands?.material || 'steel';
        const length = this.radius * 0.5;
        const width = handStyle === 'sporty' ? 10 : handStyle === 'skeleton' ? 6 : 8;

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(angle);

        // Material colors
        let color1, color2, color3;
        if (handMaterial === 'gold') {
            color1 = '#d4af37';
            color2 = '#ffd700';
            color3 = '#b8860b';
        } else if (handMaterial === 'blued') {
            color1 = '#1e3a5f';
            color2 = '#4169e1';
            color3 = '#000080';
        } else if (handMaterial === 'black') {
            color1 = '#222';
            color2 = '#444';
            color3 = '#111';
        } else {
            color1 = '#ddd';
            color2 = '#fff';
            color3 = '#bbb';
        }

        const gradient = this.ctx.createLinearGradient(0, -width/2, 0, width/2);
        gradient.addColorStop(0, color1);
        gradient.addColorStop(0.5, color2);
        gradient.addColorStop(1, color3);

        this.ctx.beginPath();
        if (handStyle === 'dauphine') {
            // Elegant diamond shape
            this.ctx.moveTo(0, length * 0.2);
            this.ctx.lineTo(-width/2, 0);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/2, 0);
        } else if (handStyle === 'sporty') {
            // Bold with luminous area
            this.ctx.moveTo(-width, 0);
            this.ctx.lineTo(-width * 0.8, -length * 0.8);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width * 0.8, -length * 0.8);
            this.ctx.lineTo(width, 0);
            this.ctx.lineTo(width/2, length * 0.2);
            this.ctx.lineTo(-width/2, length * 0.2);
        } else if (handStyle === 'skeleton') {
            // Open frame
            this.ctx.moveTo(-width/2, 0);
            this.ctx.lineTo(-width/3, -length * 0.9);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/3, -length * 0.9);
            this.ctx.lineTo(width/2, 0);
            this.ctx.lineTo(0, length * 0.15);
        } else {
            // Classic
            this.ctx.moveTo(-width, 0);
            this.ctx.lineTo(-width/2, -length * 0.7);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/2, -length * 0.7);
            this.ctx.lineTo(width, 0);
            this.ctx.lineTo(width/2, length * 0.2);
            this.ctx.lineTo(-width/2, length * 0.2);
        }
        this.ctx.closePath();

        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        this.ctx.strokeStyle = handMaterial === 'black' ? '#333' : '#666';
        this.ctx.lineWidth = 0.5;
        this.ctx.stroke();

        // Luminous material for sports hands
        if (handStyle === 'sporty' && this.watch?.hands?.luminous) {
            this.ctx.fillStyle = 'rgba(200, 255, 200, 0.8)';
            this.ctx.fillRect(-width * 0.4, -length * 0.7, width * 0.8, length * 0.4);
        }

        this.ctx.restore();
    }

    renderMinuteHand(angle) {
        const handStyle = this.watch?.hands?.style || 'classic';
        const handMaterial = this.watch?.hands?.material || 'steel';
        const length = this.radius * 0.75;
        const width = handStyle === 'sporty' ? 8 : handStyle === 'skeleton' ? 4 : 6;

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(angle);

        // Material colors
        let color1, color2, color3;
        if (handMaterial === 'gold') {
            color1 = '#d4af37';
            color2 = '#ffd700';
            color3 = '#b8860b';
        } else if (handMaterial === 'blued') {
            color1 = '#1e3a5f';
            color2 = '#4169e1';
            color3 = '#000080';
        } else if (handMaterial === 'black') {
            color1 = '#222';
            color2 = '#444';
            color3 = '#111';
        } else {
            color1 = '#ddd';
            color2 = '#fff';
            color3 = '#bbb';
        }

        const gradient = this.ctx.createLinearGradient(0, -width/2, 0, width/2);
        gradient.addColorStop(0, color1);
        gradient.addColorStop(0.5, color2);
        gradient.addColorStop(1, color3);

        this.ctx.beginPath();
        if (handStyle === 'dauphine') {
            // Elegant diamond shape
            this.ctx.moveTo(0, length * 0.15);
            this.ctx.lineTo(-width/3, 0);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/3, 0);
        } else if (handStyle === 'sporty') {
            // Bold with luminous area
            this.ctx.moveTo(-width * 0.8, 0);
            this.ctx.lineTo(-width * 0.6, -length * 0.85);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width * 0.6, -length * 0.85);
            this.ctx.lineTo(width * 0.8, 0);
            this.ctx.lineTo(width * 0.4, length * 0.15);
            this.ctx.lineTo(-width * 0.4, length * 0.15);
        } else if (handStyle === 'skeleton') {
            // Open frame
            this.ctx.moveTo(-width/3, 0);
            this.ctx.lineTo(-width/4, -length * 0.95);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/4, -length * 0.95);
            this.ctx.lineTo(width/3, 0);
            this.ctx.lineTo(0, length * 0.1);
        } else {
            // Classic
            this.ctx.moveTo(-width/2, 0);
            this.ctx.lineTo(-width/4, -length * 0.8);
            this.ctx.lineTo(0, -length);
            this.ctx.lineTo(width/4, -length * 0.8);
            this.ctx.lineTo(width/2, 0);
            this.ctx.lineTo(width/4, length * 0.15);
            this.ctx.lineTo(-width/4, length * 0.15);
        }
        this.ctx.closePath();

        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        this.ctx.strokeStyle = handMaterial === 'black' ? '#333' : '#666';
        this.ctx.lineWidth = 0.5;
        this.ctx.stroke();

        // Luminous material for sports hands
        if (handStyle === 'sporty' && this.watch?.hands?.luminous) {
            this.ctx.fillStyle = 'rgba(200, 255, 200, 0.8)';
            this.ctx.fillRect(-width * 0.3, -length * 0.8, width * 0.6, length * 0.5);
        }

        this.ctx.restore();
    }

    renderSecondHand(angle) {
        const handStyle = this.watch?.hands?.style || 'classic';
        const secondColor = this.watch?.hands?.secondColor || '#ff0000';
        const length = this.radius * 0.85;
        const counterweight = this.radius * 0.2;

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(angle);

        if (handStyle === 'sporty') {
            // Thicker sports second hand
            this.ctx.beginPath();
            this.ctx.moveTo(-1, counterweight);
            this.ctx.lineTo(-1, -length);
            this.ctx.lineTo(1, -length);
            this.ctx.lineTo(1, counterweight);
            this.ctx.closePath();
            this.ctx.fillStyle = secondColor;
            this.ctx.fill();

            // Arrow tip
            this.ctx.beginPath();
            this.ctx.moveTo(-3, -length);
            this.ctx.lineTo(0, -length - 5);
            this.ctx.lineTo(3, -length);
            this.ctx.closePath();
            this.ctx.fillStyle = secondColor;
            this.ctx.fill();
        } else if (handStyle === 'skeleton') {
            // Minimal skeleton second hand
            this.ctx.beginPath();
            this.ctx.moveTo(0, counterweight);
            this.ctx.lineTo(0, -length);
            this.ctx.strokeStyle = secondColor;
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
        } else {
            // Classic thin second hand
            this.ctx.beginPath();
            this.ctx.moveTo(0, counterweight);
            this.ctx.lineTo(0, -length);
            this.ctx.strokeStyle = secondColor;
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }

        // Counterweight
        if (handStyle !== 'skeleton') {
            this.ctx.beginPath();
            this.ctx.arc(0, counterweight * 0.7, handStyle === 'sporty' ? 8 : 6, 0, Math.PI * 2);
            this.ctx.fillStyle = secondColor;
            this.ctx.fill();
        }

        this.ctx.restore();
    }

    renderDateWindow() {
        const x = this.centerX + this.radius * 0.35;
        const y = this.centerY;

        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(x - 20, y - 12, 40, 24);

        this.ctx.strokeStyle = '#888';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x - 20, y - 12, 40, 24);

        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 16px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        const date = this.watch?.physics?.state?.datePosition || 1;
        this.ctx.fillText(date.toString(), x, y);
    }

    renderCrystalReflection() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX - this.radius * 0.3, this.centerY - this.radius * 0.3, 0,
            this.centerX, this.centerY, this.radius
        );
        gradient.addColorStop(0, 'rgba(255,255,255,0.2)');
        gradient.addColorStop(0.5, 'rgba(255,255,255,0.05)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius * 0.95, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }
}