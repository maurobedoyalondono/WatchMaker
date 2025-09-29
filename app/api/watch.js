import { Physics } from '../engine/physics.js';

export class Watch {
    constructor() {
        this.components = {};
        this.physics = new Physics();
        this.physics.watch = this;
    }

    static configure(config) {
        const watch = new Watch();

        if (config.mainspring) {
            watch.addMainspring(config.mainspring);
        }

        if (config.balance) {
            watch.addBalance(config.balance);
        }

        if (config.hairspring) {
            watch.addHairspring(config.hairspring);
        }

        if (config.escapement) {
            watch.addEscapement(config.escapement);
        }

        if (config.gearTrain) {
            watch.addGearTrain(config.gearTrain);
        }

        if (config.dial) {
            watch.dial = config.dial;
        }

        if (config.hands) {
            watch.hands = config.hands;
        }

        if (config.complications) {
            watch.complications = config.complications;
        }

        return watch;
    }

    addMainspring(config) {
        this.mainspring = {
            thickness: config.thickness || 0.11,
            length: config.length || 450,
            material: config.material || 'steel',
            turns: config.initialTurns || 8,
            maxTurns: config.maxTurns || 10,
            maxReserve: config.maxReserve || 48
        };
    }

    addBalance(config) {
        this.balance = {
            diameter: config.diameter || 10,
            mass: config.mass || 0.28,
            frequency: config.frequency || 3,
            inertia: config.inertia || 1.15e-8
        };
    }

    addHairspring(config) {
        this.hairspring = {
            material: config.material || 'nivarox',
            thickness: config.thickness || 0.03,
            activeLength: config.activeLength || 180,
            stiffness: config.stiffness || 3.5e-7
        };
    }

    addEscapement(config) {
        this.escapement = {
            type: config.type || 'swiss_lever',
            teeth: config.teeth || 15,
            liftAngle: config.liftAngle || 52
        };
    }

    addGearTrain(config) {
        this.gearTrain = {
            centerWheel: config.centerWheel || { teeth: 80, pinion: 10 },
            thirdWheel: config.thirdWheel || { teeth: 75, pinion: 10 },
            fourthWheel: config.fourthWheel || { teeth: 70, pinion: 8 },
            escapeWheel: config.escapeWheel || { teeth: 15, pinion: 8 }
        };
    }

    static adjust(path, value) {
        const parts = path.split('.');
        let target = window.app?.physics?.watch;

        if (!target) {
            console.error('No watch loaded');
            return;
        }

        for (let i = 0; i < parts.length - 1; i++) {
            target = target[parts[i]];
            if (!target) {
                console.error(`Invalid path: ${path}`);
                return;
            }
        }

        const property = parts[parts.length - 1];
        target[property] = value;

        console.log(`Adjusted ${path} to ${value}`);
    }

    static measure() {
        return window.app?.physics?.getMeasurements() || {
            rate: 0,
            amplitude: 0,
            beatError: 0,
            powerReserve: 0
        };
    }

    static run(speed = 1) {
        if (window.app) {
            window.app.setSpeed(speed);
            window.app.running = true;
        }
    }

    static pause() {
        if (window.app) {
            window.app.running = false;
        }
    }
}