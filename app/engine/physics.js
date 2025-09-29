export class Physics {
    constructor() {
        this.watch = null;
        this.time = 0;
        this.state = {
            mainspringTurns: 8,
            balanceAngle: 0,
            balanceVelocity: 0,
            escapeWheelAngle: 0,
            secondsAngle: 0,
            minutesAngle: 0,
            hoursAngle: 0,
            barrelAngle: 0,
            centerWheelAngle: 0,
            thirdWheelAngle: 0,
            fourthWheelAngle: 0,
            datePosition: 1,
            powerReserve: 42,
            amplitude: 280,
            beatError: 0.2,
            rate: 0,
            tickCount: 0,
            tockCount: 0,
            lastBeat: 0,
            beatInterval: 1/6  // 3Hz = 6 beats/sec
        };
    }

    setWatch(watch) {
        this.watch = watch;
        this.reset();
    }

    reset() {
        this.time = 0;
        this.state.mainspringTurns = 8;
        this.state.powerReserve = 42;
        this.state.amplitude = 280;
        this.state.balanceAngle = 0;
        this.state.balanceVelocity = 15;  // Start with velocity
        this.state.tickCount = 0;
        this.state.tockCount = 0;
        this.state.lastBeat = 0;
        this.state.secondsAngle = 0;
        this.state.minutesAngle = 0;
        this.state.hoursAngle = 0;
        this.state.escapeWheelAngle = 0;
        this.state.barrelAngle = 0;
        this.state.centerWheelAngle = 0;
        this.state.thirdWheelAngle = 0;
        this.state.fourthWheelAngle = 0;
    }

    update(dt) {
        if (!this.watch) return;

        this.time += dt;

        // Update balance wheel oscillation (simple harmonic motion)
        this.updateBalance(dt);

        // Update escapement based on balance
        this.updateEscapement(dt);

        // Update gear train based on escapement
        this.updateGearTrain(dt);

        // Update power reserve
        this.updatePowerReserve(dt);

        // Calculate rate
        this.calculateRate();
    }

    updateBalance(dt) {
        // Simple harmonic oscillator
        const frequency = 3;  // 3 Hz
        const omega = 2 * Math.PI * frequency;
        const k = 0.001;  // Spring constant
        const m = 0.00001;  // Mass/inertia
        const damping = 0.00002;  // Light damping

        // Spring force
        const springForce = -k * this.state.balanceAngle;

        // Damping force
        const dampingForce = -damping * this.state.balanceVelocity;

        // Check if we should impulse
        const shouldImpulse = Math.abs(this.state.balanceAngle) < 0.1 &&
                             (this.time - this.state.lastBeat) > this.state.beatInterval;

        // Apply impulse to maintain oscillation
        let impulseForce = 0;
        if (shouldImpulse && Math.abs(this.state.balanceVelocity) > 1) {
            impulseForce = 0.00005 * Math.sign(this.state.balanceVelocity);

            // Advance escapement on impulse
            this.state.escapeWheelAngle += Math.PI / 15;  // Half tooth advance (15 teeth)

            // Track beats
            if (this.state.balanceVelocity > 0) {
                this.state.tickCount++;
            } else {
                this.state.tockCount++;
            }
            this.state.lastBeat = this.time;
        }

        // Total acceleration
        const acceleration = (springForce + dampingForce + impulseForce) / m;

        // Update velocity and position
        this.state.balanceVelocity += acceleration * dt;
        this.state.balanceAngle += this.state.balanceVelocity * dt;

        // Calculate amplitude in degrees
        this.state.amplitude = Math.min(320, Math.abs(this.state.balanceAngle) * 180 / Math.PI * 10);
    }

    updateEscapement(dt) {
        // Escapement is updated in updateBalance when impulse occurs
        // Keep angle in range
        while (this.state.escapeWheelAngle > 2 * Math.PI) {
            this.state.escapeWheelAngle -= 2 * Math.PI;
        }
    }

    updateGearTrain(dt) {
        // Gear ratios from escape wheel down
        // Escape wheel drives fourth wheel (seconds hand)
        this.state.fourthWheelAngle = this.state.escapeWheelAngle * (8.0 / 70.0);
        this.state.secondsAngle = this.state.fourthWheelAngle;

        // Fourth wheel drives third wheel
        this.state.thirdWheelAngle = this.state.fourthWheelAngle * (8.0 / 75.0);

        // Third wheel drives center wheel (minutes)
        this.state.centerWheelAngle = this.state.thirdWheelAngle * (10.0 / 80.0);
        this.state.minutesAngle = this.state.centerWheelAngle;

        // Center wheel drives hour hand (12:1 reduction)
        this.state.hoursAngle = this.state.centerWheelAngle / 12.0;

        // Barrel rotates very slowly
        this.state.barrelAngle = this.state.centerWheelAngle / 7.0;

        // Normalize angles
        while (this.state.secondsAngle > 2 * Math.PI) {
            this.state.secondsAngle -= 2 * Math.PI;
        }
        while (this.state.minutesAngle > 2 * Math.PI) {
            this.state.minutesAngle -= 2 * Math.PI;
        }
        while (this.state.hoursAngle > 2 * Math.PI) {
            this.state.hoursAngle -= 2 * Math.PI;
        }
        while (this.state.centerWheelAngle > 2 * Math.PI) {
            this.state.centerWheelAngle -= 2 * Math.PI;
        }
        while (this.state.thirdWheelAngle > 2 * Math.PI) {
            this.state.thirdWheelAngle -= 2 * Math.PI;
        }
        while (this.state.fourthWheelAngle > 2 * Math.PI) {
            this.state.fourthWheelAngle -= 2 * Math.PI;
        }
        while (this.state.barrelAngle > 2 * Math.PI) {
            this.state.barrelAngle -= 2 * Math.PI;
        }

        // Update date at midnight
        const hours = (this.state.hoursAngle / (2 * Math.PI)) * 12;
        if (this.lastHours && this.lastHours > 11 && hours < 1) {
            this.state.datePosition = (this.state.datePosition % 31) + 1;
        }
        this.lastHours = hours;
    }

    updatePowerReserve(dt) {
        // Very slow power consumption
        const consumption = dt * 0.0003;
        this.state.mainspringTurns = Math.max(0, this.state.mainspringTurns - consumption);
        this.state.powerReserve = (this.state.mainspringTurns / 10) * 48;
    }

    calculateRate() {
        // Expected: 6 beats per second at 3Hz
        const expectedBeatsPerSecond = 6;
        const totalBeats = this.state.tickCount + this.state.tockCount;

        if (this.time > 1) {
            const actualBeatsPerSecond = totalBeats / this.time;
            const error = actualBeatsPerSecond - expectedBeatsPerSecond;
            this.state.rate = error * 86400 / expectedBeatsPerSecond;  // Seconds per day error
        }

        this.state.beatError = 0.2;  // ms (fixed for now)
    }

    getMeasurements() {
        return {
            rate: this.state.rate,
            amplitude: this.state.amplitude,
            beatError: this.state.beatError,
            powerReserve: this.state.powerReserve
        };
    }

    getTime() {
        return this.time;
    }

    getState() {
        return this.state;
    }
}