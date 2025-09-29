// WATCH CONFIGURATION SYSTEM
// Allow users to create custom watches with different parameters

export class WatchConfig {
    constructor(config = {}) {
        // Balance wheel configuration
        this.balance = {
            frequency: config.balance?.frequency || 3,           // Hz (3 = 21,600 vph)
            amplitude: config.balance?.amplitude || 280,        // degrees
            inertia: config.balance?.inertia || 0.00001,       // kg⋅m²
            ...config.balance
        };

        // Hairspring configuration
        this.hairspring = {
            stiffness: config.hairspring?.stiffness || this.calculateStiffness(),
            material: config.hairspring?.material || 'nivarox',
            ...config.hairspring
        };

        // Escapement configuration
        this.escapement = {
            type: config.escapement?.type || 'swiss_lever',
            teeth: config.escapement?.teeth || 15,
            liftAngle: config.escapement?.liftAngle || 52,     // degrees
            impulseAngle: config.escapement?.impulseAngle || 30, // degrees
            ...config.escapement
        };

        // Gear train configuration
        this.gearTrain = {
            centerWheel: { teeth: 80, pinion: 10, ...config.gearTrain?.centerWheel },
            thirdWheel: { teeth: 75, pinion: 10, ...config.gearTrain?.thirdWheel },
            fourthWheel: { teeth: 70, pinion: 8, ...config.gearTrain?.fourthWheel },
            escapeWheel: { teeth: 15, pinion: 8, ...config.gearTrain?.escapeWheel }
        };

        // Mainspring configuration
        this.mainspring = {
            turns: config.mainspring?.turns || 10,
            maxTurns: config.mainspring?.maxTurns || 10,
            torque: config.mainspring?.torque || 0.004,        // N⋅m
            barrelDiameter: config.mainspring?.barrelDiameter || 12, // mm
            ...config.mainspring
        };

        // Display configuration
        this.display = {
            dial: {
                style: config.display?.dial?.style || 'classic',
                color: config.display?.dial?.color || '#ffffff',
                indices: config.display?.dial?.indices || 'numbers', // numbers, markers, roman
                ...config.display?.dial
            },
            hands: {
                style: config.display?.hands?.style || 'dauphine',
                hourColor: config.display?.hands?.hourColor || '#333333',
                minuteColor: config.display?.hands?.minuteColor || '#333333',
                secondColor: config.display?.hands?.secondColor || '#ff0000',
                ...config.display?.hands
            },
            ...config.display
        };

        // Complications
        this.complications = {
            date: config.complications?.date || false,
            dayOfWeek: config.complications?.dayOfWeek || false,
            moonPhase: config.complications?.moonPhase || false,
            powerReserve: config.complications?.powerReserve || false,
            ...config.complications
        };

        // Physics tuning
        this.physics = {
            damping: config.physics?.damping || 0.000001,
            impulseStrength: config.physics?.impulseStrength || 0.0002,
            springConstant: config.physics?.springConstant || null, // Auto-calculate if null
            ...config.physics
        };
    }

    calculateStiffness() {
        // k = ω² × I where ω = 2πf
        const omega = 2 * Math.PI * this.balance.frequency;
        return omega * omega * this.balance.inertia;
    }

    getPhysicsParameters() {
        return {
            frequency: this.balance.frequency,
            inertia: this.balance.inertia,
            damping: this.physics.damping,
            impulseStrength: this.physics.impulseStrength,
            springConstant: this.physics.springConstant || this.calculateStiffness(),
            escapeTeeth: this.escapement.teeth,
            mainspringTurns: this.mainspring.turns,
            maxTurns: this.mainspring.maxTurns
        };
    }

    getGearRatios() {
        const ratios = {};

        // Calculate gear ratios for the train
        ratios.escapeToFourth = this.gearTrain.escapeWheel.pinion / this.gearTrain.fourthWheel.teeth;
        ratios.fourthToThird = this.gearTrain.fourthWheel.pinion / this.gearTrain.thirdWheel.teeth;
        ratios.thirdToCenter = this.gearTrain.thirdWheel.pinion / this.gearTrain.centerWheel.teeth;

        // Overall ratios
        ratios.escapeToSeconds = ratios.escapeToFourth;
        ratios.escapeToMinutes = ratios.escapeToFourth * ratios.fourthToThird * ratios.thirdToCenter;
        ratios.minutesToHours = 1 / 12; // Standard 12-hour dial

        return ratios;
    }
}

// Preset configurations
export const PRESETS = {
    classic: {
        balance: { frequency: 3, amplitude: 280 },
        escapement: { teeth: 15 },
        display: {
            dial: { style: 'classic', indices: 'numbers' },
            hands: { style: 'dauphine' }
        }
    },

    sports: {
        balance: { frequency: 4, amplitude: 300 },
        escapement: { teeth: 20 },
        display: {
            dial: { style: 'sporty', color: '#000000', indices: 'markers' },
            hands: { style: 'mercedes', secondColor: '#ff0000' }
        },
        complications: { date: true }
    },

    highBeat: {
        balance: { frequency: 5, amplitude: 260 },  // 36,000 vph
        escapement: { teeth: 20 },
        physics: { damping: 0.000002, impulseStrength: 0.00025 }
    },

    vintage: {
        balance: { frequency: 2.5, amplitude: 300 }, // 18,000 vph
        escapement: { teeth: 15 },
        display: {
            dial: { style: 'vintage', color: '#f5f5dc', indices: 'roman' },
            hands: { style: 'leaf' }
        }
    },

    skeleton: {
        display: {
            dial: { style: 'skeleton', color: 'transparent' },
            hands: { style: 'skeleton' }
        }
    }
};

// Export function to create watch from preset
export function createWatchFromPreset(presetName) {
    const preset = PRESETS[presetName] || PRESETS.classic;
    return new WatchConfig(preset);
}