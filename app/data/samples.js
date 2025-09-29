// Sample configurations for quick loading
// Full implementations are in /src/samples/

export const samples = {
    formal: {
        name: "Formal Dress Watch",
        description: "Elegant white dial with Roman numerals, slim profile",
        file: "/src/samples/formal.js",
        config: {
            mainspring: {
                thickness: 0.10,
                length: 480,
                material: 'nivarox',
                initialTurns: 8,
                maxTurns: 10,
                maxReserve: 42,
                springConstant: 5e-4  // N⋅m per turn
            },
            balance: {
                diameter: 9,
                mass: 0.25,
                frequency: 3,
                inertia: 1.1e-8,  // kg⋅mm² (realistic value)
                damping: 1e-9     // Very light damping
            },
            hairspring: {
                material: 'nivarox',
                thickness: 0.028,
                activeLength: 175,
                stiffness: 3.9e-7  // N⋅m/rad (ω² × I = (2π×3)² × 1.1e-8)
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 15,
                liftAngle: 50,
                efficiency: 0.3  // 30% efficiency - realistic
            },
            gearTrain: {
                centerWheel: { teeth: 80, pinion: 10 },
                thirdWheel: { teeth: 75, pinion: 10 },
                fourthWheel: { teeth: 70, pinion: 8 },
                escapeWheel: { teeth: 15, pinion: 8 }
            },
            dial: {
                style: 'formal',
                color: '#ffffff',
                indices: 'numbers',
                font: 'serif'
            },
            hands: {
                style: 'dauphine',
                material: 'blued',
                secondColor: '#4169e1',
                luminous: false,
                hour: { style: 'dauphine', material: 'steel', finish: 'polished' },
                minute: { style: 'dauphine', material: 'steel', finish: 'polished' },
                second: { style: 'baton', material: 'steel', finish: 'blued' }
            }
        }
    },

    sports: {
        name: "Sports Chronograph",
        description: "Black dial with subdials, robust construction",
        file: "/src/samples/sports.js",
        config: {
            mainspring: {
                thickness: 0.12,
                length: 500,
                material: 'nivaflex',
                initialTurns: 9,
                maxTurns: 11,
                maxReserve: 48
            },
            balance: {
                diameter: 10,
                mass: 0.30,
                frequency: 4,
                inertia: 1.3e-8
            },
            hairspring: {
                material: 'silicon',
                thickness: 0.032,
                activeLength: 185,
                stiffness: 3.8e-7
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 20,
                liftAngle: 52
            },
            gearTrain: {
                centerWheel: { teeth: 80, pinion: 10 },
                thirdWheel: { teeth: 75, pinion: 10 },
                fourthWheel: { teeth: 80, pinion: 8 },
                escapeWheel: { teeth: 20, pinion: 8 }
            },
            dial: {
                style: 'sports',
                color: '#000000',
                indices: 'markers',
                font: 'sans'
            },
            hands: {
                style: 'sporty',
                material: 'steel',
                secondColor: '#ff0000',
                luminous: true,
                hour: { style: 'mercedes', material: 'steel', finish: 'brushed', lume: true },
                minute: { style: 'mercedes', material: 'steel', finish: 'brushed', lume: true },
                second: { style: 'arrow', material: 'steel', finish: 'red' }
            },
            complications: {
                chronograph: true,
                tachymeter: true
            }
        }
    },

    basic: {
        name: "Basic Movement",
        description: "Skeleton view showing movement operation",
        file: "/src/samples/basic.js",
        config: {
            mainspring: {
                thickness: 0.11,
                length: 450,
                material: 'steel',
                initialTurns: 8,
                maxTurns: 10,
                maxReserve: 40
            },
            balance: {
                diameter: 10,
                mass: 0.28,
                frequency: 3,
                inertia: 1.15e-8
            },
            hairspring: {
                material: 'elinvar',
                thickness: 0.03,
                activeLength: 180,
                stiffness: 3.5e-7
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 15,
                liftAngle: 52
            },
            gearTrain: {
                centerWheel: { teeth: 80, pinion: 10 },
                thirdWheel: { teeth: 75, pinion: 10 },
                fourthWheel: { teeth: 70, pinion: 8 },
                escapeWheel: { teeth: 15, pinion: 8 }
            },
            dial: {
                style: 'skeleton',
                color: 'transparent',
                indices: 'dots',
                font: 'mono'
            },
            hands: {
                style: 'skeleton',
                material: 'black',
                secondColor: '#666',
                luminous: false,
                hour: { style: 'skeleton', material: 'steel', finish: 'brushed' },
                minute: { style: 'skeleton', material: 'steel', finish: 'brushed' },
                second: { style: 'simple', material: 'steel', finish: 'polished' }
            }
        }
    },

    advanced: {
        name: "Date Complication",
        description: "Movement with date window at 3 o'clock",
        file: "/src/samples/advanced.js",
        config: {
            mainspring: {
                thickness: 0.11,
                length: 470,
                material: 'nivarox',
                initialTurns: 8.5,
                maxTurns: 10.5,
                maxReserve: 45
            },
            balance: {
                diameter: 9.5,
                mass: 0.27,
                frequency: 3.5,
                inertia: 1.2e-8
            },
            hairspring: {
                material: 'nivarox',
                thickness: 0.029,
                activeLength: 178,
                stiffness: 3.4e-7
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 15,
                liftAngle: 51
            },
            gearTrain: {
                centerWheel: { teeth: 80, pinion: 10 },
                thirdWheel: { teeth: 75, pinion: 10 },
                fourthWheel: { teeth: 70, pinion: 8 },
                escapeWheel: { teeth: 15, pinion: 8 }
            },
            dial: {
                style: 'classic',
                color: '#f8f8f8',
                indices: 'numbers',
                font: 'sans'
            },
            hands: {
                style: 'classic',
                material: 'gold',
                secondColor: '#d4af37',
                luminous: false,
                hour: { style: 'dauphine', material: 'gold', finish: 'polished' },
                minute: { style: 'dauphine', material: 'gold', finish: 'polished' },
                second: { style: 'baton', material: 'gold', finish: 'polished' }
            },
            complications: {
                date: true,
                datePosition: 3
            }
        }
    },

    starter: {
        name: "Minimal Starter",
        description: "Most basic configuration to start experimenting",
        file: "/src/samples/starter.js",
        config: {
            mainspring: {
                thickness: 0.11,
                length: 400
            },
            balance: {
                diameter: 10,
                frequency: 3
            },
            hairspring: {
                thickness: 0.03,
                activeLength: 180
            },
            escapement: {
                teeth: 15
            },
            gearTrain: {
                centerWheel: { teeth: 80, pinion: 10 },
                thirdWheel: { teeth: 75, pinion: 10 },
                fourthWheel: { teeth: 70, pinion: 8 },
                escapeWheel: { teeth: 15, pinion: 8 }
            },
            dial: {
                style: 'basic',
                indices: 'markers',
                font: 'mono'
            },
            hands: {
                style: 'classic',
                material: 'steel',
                secondColor: '#ff0000',
                luminous: false,
                hour: { style: 'simple' },
                minute: { style: 'simple' },
                second: { style: 'simple' }
            }
        }
    }
};

// Helper function to load sample file
export async function loadSampleFile(sampleName) {
    const sample = samples[sampleName];
    if (sample && sample.file) {
        try {
            const module = await import(sample.file);
            return module;
        } catch (error) {
            console.error(`Failed to load sample file: ${sample.file}`, error);
            return null;
        }
    }
    return null;
}