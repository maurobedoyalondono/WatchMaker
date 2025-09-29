// WATCH SAMPLES - Configurable watches using the new system

export const WATCH_SAMPLES = {
    classic: {
        name: "Classic Dress Watch",
        description: "Elegant 3Hz movement with traditional styling",
        config: {
            balance: {
                frequency: 3,      // 21,600 vph
                amplitude: 280,    // degrees
                inertia: 0.00001
            },
            hairspring: {
                material: 'nivarox'
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 15
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'classic',
                    color: '#ffffff',
                    indices: 'numbers'
                },
                hands: {
                    style: 'dauphine',
                    hourColor: '#333333',
                    minuteColor: '#333333',
                    secondColor: '#4169e1'
                }
            },
            physics: {
                damping: 0.000001,
                impulseStrength: 0.0002
            }
        }
    },

    sports: {
        name: "Sports Chronograph",
        description: "High-beat 4Hz movement with sporty design",
        config: {
            balance: {
                frequency: 4,      // 28,800 vph
                amplitude: 300,
                inertia: 0.000012
            },
            escapement: {
                type: 'swiss_lever',
                teeth: 20
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'sporty',
                    color: '#000000',
                    indices: 'markers'
                },
                hands: {
                    style: 'mercedes',
                    hourColor: '#ffffff',
                    minuteColor: '#ffffff',
                    secondColor: '#ff0000'
                }
            },
            complications: {
                date: true
            },
            physics: {
                damping: 0.000002,
                impulseStrength: 0.00025
            }
        }
    },

    vintage: {
        name: "Vintage Manual Wind",
        description: "Classic 2.5Hz movement like vintage watches",
        config: {
            balance: {
                frequency: 2.5,    // 18,000 vph
                amplitude: 300,
                inertia: 0.000008
            },
            escapement: {
                teeth: 15
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'vintage',
                    color: '#f5f5dc',
                    indices: 'roman'
                },
                hands: {
                    style: 'leaf',
                    hourColor: '#8b4513',
                    minuteColor: '#8b4513',
                    secondColor: '#8b4513'
                }
            },
            physics: {
                damping: 0.0000008,
                impulseStrength: 0.00018
            }
        }
    },

    highBeat: {
        name: "High Frequency",
        description: "Modern 5Hz hi-beat caliber",
        config: {
            balance: {
                frequency: 5,      // 36,000 vph
                amplitude: 260,
                inertia: 0.000015
            },
            escapement: {
                teeth: 20
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'modern',
                    color: '#1a1a1a',
                    indices: 'markers'
                },
                hands: {
                    style: 'modern',
                    hourColor: '#ffffff',
                    minuteColor: '#ffffff',
                    secondColor: '#00ff00'
                }
            },
            physics: {
                damping: 0.000003,
                impulseStrength: 0.0003
            }
        }
    },

    skeleton: {
        name: "Skeleton Watch",
        description: "See-through dial showcasing the movement",
        config: {
            balance: {
                frequency: 3,
                amplitude: 280,
                inertia: 0.00001
            },
            escapement: {
                teeth: 15
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'skeleton',
                    color: 'transparent',
                    indices: 'none'
                },
                hands: {
                    style: 'skeleton',
                    hourColor: '#d4af37',
                    minuteColor: '#d4af37',
                    secondColor: '#666666'
                }
            },
            physics: {
                damping: 0.000001,
                impulseStrength: 0.0002
            }
        }
    },

    experimental: {
        name: "Experimental",
        description: "Adjustable parameters for experimentation",
        config: {
            balance: {
                frequency: 3,
                amplitude: 280,
                inertia: 0.00001
            },
            escapement: {
                teeth: 15
            },
            mainspring: {
                turns: 10,
                maxTurns: 10
            },
            display: {
                dial: {
                    style: 'technical',
                    color: '#222222',
                    indices: 'dots'
                },
                hands: {
                    style: 'simple',
                    hourColor: '#00ff00',
                    minuteColor: '#00ff00',
                    secondColor: '#ff0000'
                }
            },
            physics: {
                damping: 0.000001,
                impulseStrength: 0.0002
            }
        }
    }
};

// Function to load a sample configuration
export function loadSample(sampleName) {
    const sample = WATCH_SAMPLES[sampleName];
    if (!sample) {
        console.error(`Sample '${sampleName}' not found`);
        return null;
    }

    console.log(`Loading ${sample.name}: ${sample.description}`);
    return sample.config;
}

// Get list of available samples
export function getSampleList() {
    return Object.keys(WATCH_SAMPLES).map(key => ({
        key,
        name: WATCH_SAMPLES[key].name,
        description: WATCH_SAMPLES[key].description
    }));
}