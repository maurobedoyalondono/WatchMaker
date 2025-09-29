# WatchMaker - Complete Component Reference

This document provides exhaustive documentation of every watch component and all configurable parameters. Each parameter affects the watch's physical behavior, performance, and appearance.

## Table of Contents

1. [Power System](#power-system)
2. [Oscillator System](#oscillator-system)
3. [Escapement System](#escapement-system)
4. [Gear Train](#gear-train)
5. [Display System](#display-system)
6. [Case & Crystal](#case--crystal)
7. [Complications](#complications)
8. [Materials Reference](#materials-reference)
9. [Physics Relationships](#physics-relationships)

---

## Power System

### Mainspring

The mainspring is the power source of mechanical watches, storing energy when wound and releasing it to drive the movement.

```javascript
mainspring: {
    thickness: 0.11,      // millimeters
    length: 450,          // millimeters
    width: 1.2,           // millimeters
    material: 'nivarox',  // material type
    initialTurns: 8,      // starting wind level
    maxTurns: 10,         // maximum wind capacity
    maxReserve: 48,       // hours of power reserve
    pretension: 0.5,      // pre-wind turns
    slippage: 0.98        // bridle efficiency (0-1)
}
```

#### Parameters Explained:

**`thickness`** (0.05 - 0.20 mm)
- **Effect**: Determines torque output and number of turns
- **Thicker** (>0.12): More torque, fewer turns, shorter reserve
- **Thinner** (<0.10): Less torque, more turns, longer reserve
- **Trade-off**: Torque vs. duration
- **Calculation**: Torque ∝ thickness³ × width

**`length`** (200 - 600 mm)
- **Effect**: Determines total power reserve
- **Longer**: More turns, extended runtime
- **Shorter**: Fewer turns, reduced runtime
- **Space constraint**: Must fit in barrel
- **Calculation**: Turns = length / (2π × barrel_radius)

**`width`** (0.8 - 2.0 mm)
- **Effect**: Affects torque linearly
- **Wider**: More torque, takes more space
- **Standard**: 1.2mm for most movements

**`material`** Options:
- `'carbon_steel'`: Basic, prone to fatigue, cheap
- `'nivarox'`: Premium, consistent torque, long life
- `'nivaflex'`: High-end, excellent fatigue resistance
- `'elinvar'`: Temperature compensating

**`initialTurns`** (0 - maxTurns)
- **Effect**: Starting energy level
- **Higher**: Watch starts with more power
- **Typical**: 70-80% of maximum

**`maxTurns`** (5 - 15)
- **Effect**: Maximum winding capacity
- **Calculation**: Based on mainspring length and barrel size
- **Safety**: Automatic slip at maximum to prevent breaking

### Barrel

The barrel contains the mainspring and transmits power to the gear train.

```javascript
barrel: {
    diameter: 10.5,       // millimeters
    height: 3.5,          // millimeters
    wallThickness: 0.4,   // millimeters
    teeth: 80,            // gear teeth count
    arbor: {
        diameter: 1.5,    // millimeters
        hookType: 'T',    // T, hole, or rivet
        jeweled: true     // jeweled bearing
    },
    ratchet: {
        teeth: 60,        // click teeth
        efficiency: 0.98  // winding efficiency
    }
}
```

#### Parameters Explained:

**`diameter`** (6 - 16 mm)
- **Effect**: Determines mainspring capacity
- **Larger**: Longer mainspring, more reserve
- **Space**: Limited by movement size

**`teeth`** (60 - 100)
- **Effect**: First gear reduction
- **More teeth**: Higher ratio, slower rotation
- **Standard**: 72-84 teeth

---

## Oscillator System

### Balance Wheel

The balance wheel is the timing regulator, oscillating at a precise frequency.

```javascript
balance: {
    diameter: 10,         // millimeters
    mass: 0.28,          // grams
    frequency: 3,        // Hz (oscillations/second)
    inertia: 1.15e-8,    // kg⋅m²
    rimType: 'solid',    // solid, cut, or weighted
    screws: {
        count: 4,        // number of timing screws
        mass: 0.003,     // grams each
        material: 'gold' // for fine adjustment
    },
    temperature: {
        compensation: 'glucydur',  // none, bimetallic, glucydur
        coefficient: 0.000006      // thermal expansion
    },
    poising: {
        static: 0.001,   // grams⋅mm imbalance
        dynamic: true    // dynamic poising done
    }
}
```

#### Parameters Explained:

**`diameter`** (6 - 14 mm)
- **Effect**: Larger = more stable but needs more power
- **8mm**: High frequency movements (4-5 Hz)
- **10mm**: Standard movements (3 Hz)
- **12mm**: Vintage/marine chronometers

**`mass`** (0.15 - 0.50 g)
- **Effect**: Heavier = more stable, lower frequency
- **Light** (0.18g): For high-beat movements
- **Standard** (0.28g): 3 Hz movements
- **Heavy** (0.40g): Slow-beat, stable

**`frequency`** (2 - 5 Hz)
- **2 Hz** (14,400 vph): Vintage, smooth power
- **2.5 Hz** (18,000 vph): Classic
- **3 Hz** (21,600 vph): Modern standard
- **4 Hz** (28,800 vph): High-beat, precise
- **5 Hz** (36,000 vph): Ultra high-frequency

**`inertia`** Calculation:
- **Formula**: I = ½ × mass × radius²
- **Rim weighted**: I = mass × radius²
- **Effect**: Higher inertia = more stable, needs more power

### Hairspring (Balance Spring)

The hairspring provides the restoring force for the balance wheel.

```javascript
hairspring: {
    material: 'nivarox',  // material type
    thickness: 0.03,      // millimeters
    width: 0.12,          // millimeters
    activeLength: 180,    // millimeters
    coils: 12,            // number of coils
    curve: 'archimedes',  // archimedes or breguet
    stiffness: 3.5e-7,    // N⋅m/rad
    overcoil: {
        type: 'breguet',  // none, breguet, phillips
        height: 0.8,      // mm above flat coils
        angle: 220        // degrees of curve
    },
    attachment: {
        inner: 'collet',  // collet or pinned
        outer: 'stud',    // stud or mobile_stud
        studPosition: 0   // degrees adjustment
    },
    regulation: {
        pins: true,       // regulator pins present
        spacing: 0.4,     // mm between pins
        range: 15         // seconds/day adjustment
    }
}
```

#### Parameters Explained:

**`material`** Options:
- `'steel'`: Basic, temperature sensitive
- `'elinvar'`: Self-compensating alloy
- `'nivarox'`: Modern standard, stable
- `'silicon'`: High-tech, antimagnetic, no temperature drift

**`thickness`** (0.02 - 0.05 mm)
- **Thicker**: Stiffer spring, faster rate
- **Thinner**: Weaker spring, slower rate
- **Formula**: Stiffness ∝ thickness³

**`activeLength`** (120 - 250 mm)
- **Effect**: Primary timing adjustment
- **Longer**: Slower rate (weaker spring)
- **Shorter**: Faster rate (stronger spring)
- **Adjustment**: ±2mm = ±30 seconds/day

**`overcoil`** Types:
- **None**: Flat spiral, position errors
- **Breguet**: Raised final coil, better isochronism
- **Phillips**: Mathematical curve, best performance

---

## Escapement System

### Pallet Fork

The pallet fork controls energy release from the escape wheel to the balance.

```javascript
palletFork: {
    type: 'swiss_lever',     // swiss_lever, english, pin
    span: 3.8,               // mm (center to pallet stone)
    thickness: 0.25,         // mm
    material: 'steel',       // base material

    palletStones: {
        entry: {
            material: 'synthetic_ruby',
            width: 0.4,      // mm
            length: 1.2,     // mm
            angle: 75,       // degrees to fork axis
            friction: 0.15   // coefficient
        },
        exit: {
            material: 'synthetic_ruby',
            width: 0.4,
            length: 1.2,
            angle: 75,
            friction: 0.15
        }
    },

    geometry: {
        liftAngle: 52,       // total degrees
        drawAngle: 12,       // pull-in angle
        dropAngle: 1.5,      // drop to lock
        lockAngle: 2,        // safety depth
        totalAngle: 8,       // fork swing angle
    },

    safety: {
        dart: {
            length: 0.8,     // mm
            clearance: 0.05  // mm from roller
        },
        guardPin: true,      // prevent overthrow
        hornClearance: 0.5   // degrees
    },

    banking: {
        leftPin: 8,          // degrees from center
        rightPin: 8,         // degrees from center
        adjustable: true     // can be adjusted
    }
}
```

#### Parameters Explained:

**`liftAngle`** (45 - 55 degrees)
- **Effect**: Energy transfer efficiency
- **Higher** (>52°): More impulse, less efficient
- **Lower** (<50°): Less impulse, more efficient
- **Standard**: 50-52° for Swiss lever

**`palletStones`** Materials:
- `'ruby'`: Natural, good hardness
- `'synthetic_ruby'`: Consistent quality
- `'sapphire'`: Hardest, lowest friction
- `'steel'`: Budget option, higher wear

### Escape Wheel

The escape wheel delivers impulses to the pallet fork.

```javascript
escapeWheel: {
    teeth: 15,              // number of teeth
    module: 0.25,           // tooth size
    diameter: 6.5,          // mm
    thickness: 0.18,        // mm
    material: 'steel',      // wheel material

    toothProfile: {
        type: 'club',       // club or ratchet
        tipRadius: 0.05,    // mm
        heelRadius: 0.08,   // mm
        flankAngle: 15,     // degrees
        undercutAngle: 2    // degrees
    },

    pinion: {
        teeth: 8,           // leaves count
        diameter: 0.72,     // mm
        module: 0.09        // tooth size
    },

    impulse: {
        face: 'locking',    // locking or impulse
        angle: 8,           // degrees
        efficiency: 0.45    // typical lever efficiency
    }
}
```

#### Parameters Explained:

**`teeth`** Count:
- **15 teeth**: Standard for 3 Hz
- **20 teeth**: For 4 Hz movements
- **21 teeth**: Co-axial escapements

**`toothProfile`** Types:
- **Club tooth**: Standard Swiss lever
- **Ratchet**: English lever
- **Special**: Co-axial, Daniels

---

## Gear Train

### Center Wheel (Minutes)

```javascript
centerWheel: {
    teeth: 80,              // wheel teeth
    module: 0.15,           // tooth size mm
    diameter: 12,           // mm
    thickness: 0.3,         // mm
    material: 'brass',      // wheel material

    pinion: {
        teeth: 10,          // leaves
        module: 0.12,       // tooth size
        diameter: 1.2,      // mm
        material: 'steel'   // harder than wheel
    },

    pivots: {
        top: {
            diameter: 0.12,  // mm
            jewel: 'ruby',   // bearing type
            oiled: true,     // lubricated
            capJewel: true   // end stone
        },
        bottom: {
            diameter: 0.12,
            jewel: 'ruby',
            oiled: true,
            capJewel: false
        }
    },

    function: {
        rotation: 3600,     // seconds per revolution
        drives: 'minutes',  // minute hand
        ratio: 8            // 80:10 reduction
    }
}
```

### Third Wheel

```javascript
thirdWheel: {
    teeth: 75,              // wheel teeth
    module: 0.14,           // tooth size
    diameter: 10.5,         // mm
    position: 'offset',     // offset or inline

    pinion: {
        teeth: 10,          // leaves
        module: 0.11,
        diameter: 1.1
    },

    function: {
        rotation: 450,      // seconds (7.5 minutes)
        ratio: 7.5,         // 75:10
        purpose: 'reduction' // speed reduction
    }
}
```

### Fourth Wheel (Seconds)

```javascript
fourthWheel: {
    teeth: 70,              // wheel teeth
    module: 0.13,
    diameter: 9.1,
    extended: true,         // extends through dial

    pinion: {
        teeth: 8,           // drives escape wheel
        module: 0.10,
        diameter: 0.8
    },

    function: {
        rotation: 60,       // seconds per revolution
        drives: 'seconds',  // second hand
        directDrive: true   // directly visible
    }
}
```

---

## Display System

### Dial

```javascript
dial: {
    diameter: 28,           // mm (for 34mm case)
    thickness: 0.4,         // mm
    material: 'brass',      // base material

    style: {
        type: 'classic',    // classic, sports, skeleton
        finish: 'sunburst', // sunburst, matte, guilloche
        color: '#ffffff',   // hex color
        luminosity: 0.9     // 0-1 brightness
    },

    indices: {
        type: 'roman',      // roman, arabic, stick, dot
        applied: true,      // raised or printed
        material: 'gold',   // index material
        lume: {
            type: 'superluminova_c3',
            intensity: 100,  // initial brightness
            decay: 30        // minutes half-life
        }
    },

    subdials: [
        {
            position: 6,     // o'clock position
            diameter: 8,     // mm
            type: 'seconds', // seconds, chrono, date
            sunken: 0.2      // mm depth
        }
    ],

    text: {
        brand: {
            text: 'WATCHMAKER',
            position: [0, 6], // x, y mm from center
            font: 'helvetica',
            size: 1.2        // mm height
        },
        model: {
            text: 'Precision',
            position: [0, 4],
            size: 0.8
        }
    },

    windows: {
        date: {
            position: [7, 0], // mm from center
            width: 4,        // mm
            height: 3,       // mm
            frame: 'polished'
        }
    }
}
```

### Hands

```javascript
hands: {
    hour: {
        style: 'dauphine',   // dauphine, mercedes, baton, leaf
        length: 9,           // mm from center
        width: {
            base: 1.5,       // mm at center
            middle: 0.8,     // mm at middle
            tip: 0.2         // mm at tip
        },
        thickness: 0.25,     // mm
        material: 'steel',   // base material
        finish: 'polished',  // polished, brushed, blued

        mass: 0.018,         // grams
        balance: {
            centerOfMass: 4.5, // mm from center
            counterweight: false
        },

        lume: {
            coverage: 0.7,    // 70% of surface
            material: 'superluminova',
            color: 'green'
        },

        mounting: {
            hole: 0.45,       // mm diameter
            friction: 0.0002  // N⋅m to move
        }
    },

    minute: {
        style: 'dauphine',
        length: 13,          // longer than hour
        width: {
            base: 1.2,
            middle: 0.6,
            tip: 0.15
        },
        mass: 0.022,
        // ... similar properties
    },

    second: {
        style: 'baton',
        length: 14,
        width: 0.2,          // uniform width
        mass: 0.008,

        counterweight: {
            shape: 'lollipop', // lollipop, arrow, none
            mass: 0.004,      // grams
            length: 3.5       // mm
        },

        tip: {
            length: 2,        // mm
            color: '#ff0000'  // red tip
        }
    }
}
```

#### Hand Styles Explained:

**Dauphine**
- Faceted, tapered, elegant
- Two or three facets
- Classic dress watch style

**Mercedes**
- Three-pointed hour hand
- Sport/tool watch style
- Good lume application area

**Baton**
- Straight, simple stick
- Modern, minimalist
- Uniform width

**Leaf**
- Curved, organic shape
- Vintage inspired
- Tapered to point

**Cathedral**
- Gothic architecture inspired
- Complex geometry
- Premium appearance

**Skeleton**
- Open-worked design
- Reduces weight
- Shows dial below

---

## Case & Crystal

### Case

```javascript
case: {
    diameter: 39,           // mm external
    thickness: 11.5,        // mm total height
    lugToLug: 47,          // mm lug tip to tip
    lugWidth: 20,          // mm strap width

    material: {
        type: 'steel_316L',  // steel, titanium, gold
        hardness: 220,       // Vickers
        density: 7900,       // kg/m³
        magnetic: false      // antimagnetic
    },

    finish: {
        bezel: 'polished',   // polished, brushed, blasted
        sides: 'brushed',    // case band finish
        lugs: {
            top: 'polished',
            sides: 'brushed'
        },
        graining: {
            direction: 'horizontal',
            roughness: 0.8    // micrometers
        }
    },

    bezel: {
        type: 'fixed',       // fixed, rotating, bi-directional
        material: 'steel',
        insert: 'none',      // ceramic, aluminum, none
        markings: 'none'     // diving, tachymeter, none
    },

    crown: {
        diameter: 3,         // mm
        height: 2.5,         // mm projection
        type: 'pull',        // pull or screw-down
        positions: 2,        // 2 or 3 positions
        guards: false        // crown guards
    },

    waterResistance: {
        rating: 100,         // meters
        tested: true,
        seals: {
            crown: 2,        // number of gaskets
            caseback: 1,
            crystal: 1
        }
    },

    caseback: {
        type: 'solid',       // solid or exhibition
        attachment: 'screw', // screw or snap
        engraving: true
    }
}
```

### Crystal

```javascript
crystal: {
    material: 'sapphire',   // sapphire, mineral, acrylic
    thickness: {
        center: 1.5,         // mm
        edge: 1.2            // mm (if domed)
    },
    diameter: 30,           // mm

    profile: {
        type: 'domed',       // flat, domed, box
        height: 0.8,         // mm above flat
        curve: 'spherical'   // spherical or cylindrical
    },

    properties: {
        hardness: 9,         // Mohs scale
        refractive: 1.77,    // index
        transmission: 0.99,  // light transmission
        scratch: 2000        // Vickers hardness
    },

    coating: {
        antiReflective: {
            type: 'double',  // none, single, double
            sides: 'both',   // inner, outer, both
            layers: 6,       // number of coatings
            color: 'blue',   // blue, purple, clear
            transmission: 0.995
        }
    },

    magnification: {
        date: {
            enabled: true,
            factor: 2.5,     // magnification
            type: 'cyclops'  // cyclops or integrated
        }
    }
}
```

---

## Complications

### Date Display

```javascript
date: {
    type: 'simple',         // simple, big date, pointer
    position: 3,            // o'clock position

    mechanism: {
        wheel: {
            teeth: 31,       // days
            material: 'brass',
            printed: 'black' // number color
        },

        driver: {
            type: 'finger',  // finger, cam, continuous
            teeth: 4,
            rotation: 24     // hours per revolution
        },

        change: {
            type: 'semi_instantaneous',
            startTime: '23:00',
            duration: 120,   // seconds
            energy: 'spring' // spring or direct
        },

        jumper: {
            type: 'spring',  // spring or click
            tension: 'medium',
            material: 'steel'
        }
    },

    quickset: {
        enabled: true,
        crown: 1,           // crown position
        direction: 'forward',
        clutch: 'yoke'     // yoke or intermediate
    },

    display: {
        window: {
            width: 4,        // mm
            height: 3,       // mm
            frame: 'polished',
            magnified: true
        },
        font: {
            type: 'helvetica',
            size: 2.5,       // mm
            color: 'black',
            background: 'white'
        }
    }
}
```

### Chronograph

```javascript
chronograph: {
    type: 'integrated',     // integrated or modular

    mechanism: {
        clutch: {
            type: 'vertical',  // vertical, horizontal, oscillating
            engagement: 'smooth',
            wheels: 2
        },

        columnWheel: {
            columns: 6,
            ratchet: 12,
            material: 'steel'
        },

        reset: {
            type: 'hammer',    // hammer or heart
            simultaneous: true,
            spring: 'coiled'
        }
    },

    subdials: {
        seconds: {
            position: 9,       // o'clock
            divisions: 60,
            hand: 'needle'
        },
        minutes: {
            position: 3,
            divisions: 30,
            counter: true
        },
        hours: {
            position: 6,
            divisions: 12,
            counter: true
        }
    },

    pushers: {
        start: {
            position: 2,       // o'clock
            diameter: 3,       // mm
            travel: 1.5        // mm
        },
        reset: {
            position: 4,
            diameter: 3,
            travel: 1.5
        }
    },

    performance: {
        accuracy: 0.1,        // seconds
        flyback: false,      // instant reset
        split: false         // split seconds
    }
}
```

### Power Reserve Indicator

```javascript
powerReserve: {
    type: 'linear',          // linear or circular
    position: 12,            // o'clock position

    display: {
        range: [0, 48],      // hours
        divisions: 8,
        markings: '0-48',
        arc: 120,            // degrees for circular
        length: 10           // mm for linear
    },

    mechanism: {
        differential: true,  // uses differential
        gearing: 25.2,       // ratio
        friction: 0.02       // loss factor
    },

    hand: {
        style: 'needle',
        length: 5,           // mm
        color: 'blued'
    }
}
```

---

## Materials Reference

### Metal Properties

| Material | Density (kg/m³) | Young's Modulus (GPa) | Hardness (Vickers) | Magnetic | Cost |
|----------|----------------|----------------------|-------------------|----------|------|
| Steel 316L | 7900 | 200 | 220 | Yes | Low |
| Brass | 8400 | 100 | 120 | No | Low |
| Titanium | 4500 | 110 | 320 | No | High |
| Gold 18k | 15600 | 78 | 180 | No | Very High |
| Aluminum | 2700 | 70 | 100 | No | Low |
| Bronze | 8900 | 110 | 150 | No | Medium |
| Platinum | 21450 | 170 | 400 | No | Extreme |

### Spring Materials

| Material | Young's Modulus (GPa) | Temp Coefficient | Magnetic | Fatigue Cycles | Cost |
|----------|----------------------|------------------|----------|----------------|------|
| Carbon Steel | 200 | -0.0005 | Yes | 10,000 | Low |
| Elinvar | 200 | -0.0001 | Yes | 100,000 | Medium |
| Nivarox | 215 | -0.00006 | No | 1,000,000 | High |
| Silicon | 185 | 0 | No | Unlimited | Very High |

### Jewel Materials

| Material | Hardness (Mohs) | Friction Coefficient | Thermal Conductivity | Cost |
|----------|-----------------|---------------------|---------------------|------|
| Ruby (natural) | 9 | 0.15 | 46 W/mK | High |
| Synthetic Ruby | 9 | 0.14 | 46 W/mK | Medium |
| Sapphire | 9 | 0.14 | 42 W/mK | Medium |
| Diamond | 10 | 0.10 | 2000 W/mK | Extreme |

### Lubricants

| Type | Viscosity (cSt) | Temperature Range | Application | Life (years) |
|------|----------------|-------------------|-------------|--------------|
| 9010 | 120 | -30°C to +60°C | Mainspring | 3-5 |
| 9020 | 80 | -20°C to +50°C | Train wheels | 3-5 |
| 9415 | 15 | -40°C to +80°C | Escapement | 2-3 |
| Epilame | Coating | All | Surface treatment | 5+ |

---

## Physics Relationships

### Fundamental Equations

#### Torque Transfer
```
Output_Torque = Input_Torque × Gear_Ratio × Efficiency
Efficiency = (1 - friction_loss) × (1 - mesh_loss) × (1 - bearing_loss)
```

#### Balance Frequency
```
f = 1/(2π) × √(k/I)
where:
  f = frequency (Hz)
  k = spring constant (N⋅m/rad)
  I = moment of inertia (kg⋅m²)
```

#### Spring Constant
```
k = (E × I_section) / L
where:
  E = Young's modulus (Pa)
  I_section = (width × thickness³) / 12
  L = active length (m)
```

#### Power Reserve
```
Reserve_Hours = (Mainspring_Turns × Barrel_Ratio) / (Frequency × 2 × 3600)
```

#### Rate Change with Temperature
```
Rate_Change = -0.5 × α × ΔT × 86400
where:
  α = thermal expansion coefficient
  ΔT = temperature change (°C)
```

#### Amplitude vs Torque
```
Amplitude = arcsin(√(2 × Impulse_Energy / (k × I)))
```

### Parameter Interactions

#### Mainspring Thickness → Power Flow
- Thicker mainspring → More torque
- More torque → Higher amplitude
- Higher amplitude → Better timekeeping (up to 310°)
- Above 320° → Risk of overbanking

#### Balance Mass → Frequency
- Higher mass → Lower frequency (needs adjustment)
- Lower frequency → Longer power reserve
- Lower frequency → Larger timing variations

#### Hairspring Length → Rate
- Longer hairspring → Slower rate
- ±1mm length → ±15 seconds/day
- Temperature affects length → Rate variation

#### Gear Ratios → Timing
```
Center (80:10) × Third (75:10) × Fourth (70:8) × Escape (15:8) = Total Ratio
Total must equal: Frequency × 2 × Escape_Teeth × 3600
```

### Troubleshooting Guide

| Symptom | Likely Cause | Solution |
|---------|--------------|----------|
| Fast rate (>10 s/d) | Hairspring too short | Increase activeLength |
| Slow rate (<-10 s/d) | Hairspring too long | Decrease activeLength |
| Low amplitude (<250°) | Insufficient torque | Increase mainspring thickness |
| High amplitude (>310°) | Too much torque | Decrease mainspring thickness |
| Poor reserve (<36h) | Mainspring too short | Increase length |
| Beat error (>1ms) | Pallet asymmetry | Adjust banking pins |
| Position variance | Balance poise error | Adjust screw weights |

---

## Advanced Configuration Examples

### Ultra-Thin Movement (<3mm)
```javascript
{
    mainspring: { thickness: 0.08, length: 600, barrelDiameter: 20 },
    balance: { diameter: 12, mass: 0.25, frequency: 3 },
    gearTrain: {
        layout: 'peripheral',  // wheels around edge
        centerWheel: { teeth: 120, module: 0.10 }
    }
}
```

### High-Frequency Movement (5 Hz)
```javascript
{
    mainspring: { thickness: 0.09, length: 500, material: 'nivarox' },
    balance: { diameter: 8, mass: 0.18, frequency: 5 },
    hairspring: { material: 'silicon', thickness: 0.025 },
    escapement: { teeth: 20, efficiency: 0.50 }
}
```

### Maximum Power Reserve (7 days)
```javascript
{
    mainspring: { thickness: 0.14, length: 700, barrels: 2 },
    balance: { frequency: 2.5 },  // Lower frequency
    gearTrain: {
        additionalReduction: true,
        efficiency: 0.98  // High efficiency required
    }
}
```

---

## Testing Your Configuration

1. **Basic Function**: Does it tick?
2. **Rate Accuracy**: Within ±15 s/day?
3. **Amplitude**: Between 250° and 310°?
4. **Power Reserve**: Meets specification?
5. **Temperature**: Stable from 5°C to 35°C?
6. **Positions**: Variance <10 s/day across positions?

## Best Practices

1. Start with proven ratios (80-75-70-15)
2. Adjust one parameter at a time
3. Monitor amplitude as primary health indicator
4. Use materials appropriate for function
5. Balance power consumption vs reserve
6. Test across temperature range
7. Verify gear ratios mathematically
8. Consider manufacturing tolerances

---

*This document represents the complete technical specification for WatchMaker components. Each parameter has physical meaning and affects the watch's performance in realistic ways.*