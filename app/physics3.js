// CONFIGURABLE WATCH PHYSICS ENGINE

export class ConfigurablePhysics {
    constructor(watchConfig) {
        this.config = watchConfig;
        this.params = watchConfig.getPhysicsParameters();
        this.ratios = watchConfig.getGearRatios();

        // Time tracking
        this.elapsedTime = 0;
        this.beatCount = 0;

        // Balance wheel state
        this.balance = {
            angle: 0,
            velocity: 20,  // Initial kick
            targetAmplitude: (this.config.balance.amplitude * Math.PI) / 180
        };

        // Gear angles (all in radians)
        this.gears = {
            escape: 0,
            fourth: 0,
            third: 0,
            center: 0,
            hour: 0,
            barrel: 0
        };

        // Mainspring state
        this.mainspring = {
            turns: this.params.mainspringTurns,
            maxTurns: this.params.maxTurns
        };

        // Measurements
        this.measurements = {
            rate: 0,
            amplitude: 0,
            beatError: 0,
            powerReserve: 0
        };

        // Track maximum amplitude
        this.maxAmplitude = 0;
        this.lastBeatTime = 0;
    }

    step(dt) {
        this.elapsedTime += dt;

        // Get physics parameters
        const k = this.params.springConstant;
        const m = this.params.inertia;
        const damping = this.params.damping;

        // 1. Calculate spring force (harmonic oscillator)
        const springForce = -k * this.balance.angle;

        // 2. Calculate damping force
        const dampingForce = -damping * this.balance.velocity;

        // 3. Check for escapement impulse
        let impulse = 0;
        const nearZero = Math.abs(this.balance.angle) < 0.2;
        const hasVelocity = Math.abs(this.balance.velocity) > 5;
        const expectedBeatPeriod = 1 / (this.params.frequency * 2); // Two beats per oscillation

        if (nearZero && hasVelocity) {
            const timeSinceLastBeat = this.elapsedTime - this.lastBeatTime;

            if (timeSinceLastBeat > expectedBeatPeriod * 0.9) {  // Allow some variation
                if (this.mainspring.turns > 0) {
                    // Impulse strength based on configuration
                    impulse = this.params.impulseStrength * Math.sign(this.balance.velocity);

                    // Advance escape wheel
                    const escapeAdvance = Math.PI / this.params.escapeTeeth;
                    this.gears.escape += escapeAdvance;

                    this.beatCount++;
                    this.lastBeatTime = this.elapsedTime;
                }
            }
        }

        // 4. Update balance dynamics
        const totalForce = springForce + dampingForce + impulse;
        const acceleration = totalForce / m;

        this.balance.velocity += acceleration * dt;
        this.balance.angle += this.balance.velocity * dt;

        // Track maximum amplitude
        const currentAmplitude = Math.abs(this.balance.angle);
        if (currentAmplitude > this.maxAmplitude) {
            this.maxAmplitude = currentAmplitude;
        }
        // Reset max when crossing zero
        if (Math.abs(this.balance.angle) < 0.05 && this.maxAmplitude > 0) {
            this.measurements.amplitude = this.maxAmplitude * 180 / Math.PI;
            this.maxAmplitude = 0;
        }

        // 5. Update gear train using configured ratios
        this.gears.fourth = this.gears.escape * this.ratios.escapeToFourth;
        this.gears.third = this.gears.fourth * this.ratios.fourthToThird;
        this.gears.center = this.gears.third * this.ratios.thirdToCenter;
        this.gears.hour = this.gears.center * this.ratios.minutesToHours;
        this.gears.barrel = this.gears.center / 7;  // Barrel ratio

        // 6. Update mainspring
        const powerConsumptionRate = 0.000003;  // Calibrated for ~48 hour reserve
        this.mainspring.turns = Math.max(0, this.mainspring.turns - powerConsumptionRate * dt);

        // 7. Update measurements
        this.updateMeasurements();
    }

    updateMeasurements() {
        // Rate calculation
        if (this.elapsedTime > 1) {
            const expectedBeats = this.elapsedTime * this.params.frequency * 2;
            const actualBeats = this.beatCount;
            const error = (actualBeats - expectedBeats) / expectedBeats;
            this.measurements.rate = error * 86400;
        }

        // Power reserve
        const reserveHours = this.config.mainspring.powerReserveHours || 48;
        this.measurements.powerReserve = (this.mainspring.turns / this.mainspring.maxTurns) * reserveHours;

        // Beat error (simplified)
        this.measurements.beatError = 0.2;
    }

    getState() {
        return {
            // Balance
            balanceAngle: this.balance.angle,
            balanceVelocity: this.balance.velocity,

            // Gears
            escapeWheelAngle: this.gears.escape,
            fourthWheelAngle: this.gears.fourth,
            thirdWheelAngle: this.gears.third,
            centerWheelAngle: this.gears.center,
            barrelAngle: this.gears.barrel,

            // Time display
            secondsAngle: this.gears.fourth,
            minutesAngle: this.gears.center,
            hoursAngle: this.gears.hour,

            // Measurements
            amplitude: this.measurements.amplitude,
            rate: this.measurements.rate,
            beatError: this.measurements.beatError,
            powerReserve: this.measurements.powerReserve,

            // Other
            mainspringTurns: this.mainspring.turns,

            // Configuration (for renderer)
            config: this.config
        };
    }

    reset() {
        this.elapsedTime = 0;
        this.beatCount = 0;
        this.balance.angle = 0;
        this.balance.velocity = 20;
        this.gears.escape = 0;
        this.gears.fourth = 0;
        this.gears.third = 0;
        this.gears.center = 0;
        this.gears.hour = 0;
        this.gears.barrel = 0;
        this.mainspring.turns = this.params.mainspringTurns;
        this.lastBeatTime = 0;
        this.maxAmplitude = 0;
    }

    wind(turns) {
        this.mainspring.turns = Math.min(this.mainspring.maxTurns, this.mainspring.turns + turns);
    }

    setTime(hours, minutes, seconds) {
        // Calculate angles for the given time
        this.gears.hour = (hours % 12) * (2 * Math.PI / 12) + (minutes / 60) * (2 * Math.PI / 12);
        this.gears.center = minutes * (2 * Math.PI / 60) + (seconds / 60) * (2 * Math.PI / 60);
        this.gears.fourth = seconds * (2 * Math.PI / 60);

        // Back-calculate other wheels
        this.gears.third = this.gears.fourth / this.ratios.fourthToThird;
        this.gears.escape = this.gears.fourth / this.ratios.escapeToFourth;
    }
}