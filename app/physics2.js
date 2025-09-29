// PROPER WATCH PHYSICS - FROM SCRATCH
// A mechanical watch works by energy flow: Mainspring -> Gear Train -> Escapement -> Balance

export class WatchPhysics {
    constructor(config = null) {
        // Store configuration for renderer
        this.config = config;

        // Time tracking
        this.elapsedTime = 0;
        this.beatCount = 0;

        // Balance wheel state (the heart of timekeeping)
        this.balance = {
            angle: 0,           // Current angle in radians
            velocity: 0,        // Angular velocity rad/s
            amplitude: 4.88,    // Target amplitude (280° = 4.88 rad)
            frequency: 3,       // 3 Hz = 21,600 vph
            period: 1/3,        // One complete oscillation
        };

        // Escapement state
        this.escapement = {
            angle: 0,           // Current angle
            teeth: 15,          // Number of teeth
            locked: true,       // Is pallet locked?
            impulsePhase: false // Are we in impulse phase?
        };

        // Gear train - all angles in radians
        this.gears = {
            escape: 0,      // Escape wheel
            fourth: 0,      // Fourth wheel (seconds)
            third: 0,       // Third wheel
            center: 0,      // Center wheel (minutes)
            hour: 0,        // Hour wheel
            barrel: 0       // Mainspring barrel
        };

        // Energy state
        this.mainspring = {
            turns: 10,      // Start fully wound
            maxTurns: 10,   // Fully wound
            torque: 0.004   // N·m available torque
        };

        // Measurements
        this.measurements = {
            rate: 0,        // Seconds/day error
            amplitude: 280, // Degrees
            beatError: 0,   // ms
            powerReserve: 42 // hours
        };

        // Initialize with a kick
        this.balance.velocity = 20;  // rad/s to start oscillation
    }

    step(dt) {
        this.elapsedTime += dt;

        // 1. Calculate forces on balance wheel
        const omega = 2 * Math.PI * this.balance.frequency;
        const k = omega * omega * 0.00001;  // Spring constant from frequency

        // Spring restoring force (Hooke's law)
        const springForce = -k * this.balance.angle;

        // Very light damping - was too strong!
        const dampingForce = -0.000001 * this.balance.velocity;

        // 2. Check for escapement interaction
        let impulse = 0;

        // Escapement gives impulse near zero crossing
        const nearZero = Math.abs(this.balance.angle) < 0.2;
        const movingPositive = this.balance.velocity > 0;
        const enoughVelocity = Math.abs(this.balance.velocity) > 5;

        if (nearZero && enoughVelocity) {
            // Time for a beat!
            const timeSinceLastBeat = this.elapsedTime - (this.beatCount * 0.1667); // 6 beats/sec

            if (timeSinceLastBeat > 0.15) {  // Minimum time between beats
                // Give stronger impulse to maintain oscillation
                const powerFactor = this.mainspring.turns > 0 ? 1 : 0;  // Full power while wound
                impulse = 0.0002 * powerFactor * Math.sign(this.balance.velocity);

                // Only advance if mainspring has power
                if (this.mainspring.turns > 0) {
                    // Advance escape wheel by half a tooth
                    this.gears.escape += Math.PI / this.escapement.teeth;
                    this.beatCount++;

                    // Log ALL gears to verify they're working
                    if (this.beatCount % 30 === 0) {  // Every 5 seconds at 6 beats/sec
                        console.log('Beat:', this.beatCount,
                                   'Escape:', this.gears.escape.toFixed(3),
                                   'Fourth:', this.gears.fourth.toFixed(3),
                                   'Third:', this.gears.third.toFixed(3),
                                   'Center:', this.gears.center.toFixed(3));
                    }
                }
            }
        }

        // 3. Update balance wheel dynamics
        const totalForce = springForce + dampingForce + impulse;
        const acceleration = totalForce / 0.00001;  // F = ma

        this.balance.velocity += acceleration * dt;
        this.balance.angle += this.balance.velocity * dt;

        // 4. Update gear train based on escape wheel
        // Each gear reduces speed through the train
        // Escape wheel -> Fourth wheel (8:70 ratio)
        this.gears.fourth = this.gears.escape * (8.0 / 70.0);

        // Fourth -> Third (8:75 ratio)
        this.gears.third = this.gears.fourth * (8.0 / 75.0);

        // Third -> Center (10:80 ratio)
        this.gears.center = this.gears.third * (10.0 / 80.0);

        // Center -> Hour (1:12 ratio for 12 hour dial)
        this.gears.hour = this.gears.center / 12.0;

        // Barrel turns very slowly
        this.gears.barrel = this.gears.center / 7.0;

        // 5. Update mainspring (power reserve)
        const powerUsed = dt * 0.000003;  // Much slower - should last 48+ hours
        this.mainspring.turns = Math.max(0, this.mainspring.turns - powerUsed);

        // 6. Calculate measurements
        this.updateMeasurements();
    }

    updateMeasurements() {
        // Amplitude: maximum angle in degrees
        this.measurements.amplitude = Math.abs(this.balance.angle) * 180 / Math.PI;

        // Rate: timing error in seconds/day
        if (this.elapsedTime > 1) {
            const expectedBeats = this.elapsedTime * 6;  // 6 beats/sec at 3Hz
            const actualBeats = this.beatCount;
            const error = (actualBeats - expectedBeats) / expectedBeats;
            this.measurements.rate = error * 86400;  // Convert to s/day
        }

        // Power reserve in hours
        this.measurements.powerReserve = (this.mainspring.turns / this.mainspring.maxTurns) * 48;

        // Beat error (simplified)
        this.measurements.beatError = 0.2;
    }

    // Get current state for rendering
    getState() {
        return {
            // Balance wheel
            balanceAngle: this.balance.angle,
            balanceVelocity: this.balance.velocity,

            // Gear train angles
            escapeWheelAngle: this.gears.escape,
            fourthWheelAngle: this.gears.fourth,
            thirdWheelAngle: this.gears.third,
            centerWheelAngle: this.gears.center,
            barrelAngle: this.gears.barrel,

            // Time display angles
            secondsAngle: this.gears.fourth,     // Fourth wheel = seconds
            minutesAngle: this.gears.center,     // Center wheel = minutes
            hoursAngle: this.gears.hour,         // Hour wheel

            // Measurements
            amplitude: this.measurements.amplitude,
            rate: this.measurements.rate,
            beatError: this.measurements.beatError,
            powerReserve: this.measurements.powerReserve,

            // Other
            mainspringTurns: this.mainspring.turns,

            // Configuration for renderer
            config: this.config
        };
    }

    setConfig(config) {
        this.config = config;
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
        this.mainspring.turns = 10;  // Start fully wound
    }
}