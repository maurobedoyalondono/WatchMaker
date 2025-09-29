# WatchMaker - Technical Design Specification

## 1. Architecture Overview

### 1.1 System Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                      Browser Environment                      │
├─────────────────────────────────────────────────────────────┤
│                    Rendering Layer (Canvas/SVG)              │
├─────────────────────────────────────────────────────────────┤
│                      Configuration API                        │
├─────────────────────────────────────────────────────────────┤
│                     Physics Engine Core                       │
├─────────────────────────────────────────────────────────────┤
│                    Component State Manager                    │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Module Structure
```javascript
/app/
  /engine/
    physics.js         // Core physics calculations
    mechanical.js      // Mechanical movement simulation
    quartz.js         // Quartz movement simulation
    hybrid.js         // Hybrid systems
  /components/
    registry.js       // Component definitions
    materials.js      // Material properties database
    validation.js     // Component compatibility checks
  /render/
    canvas.js         // Canvas rendering engine
    layers.js         // Layer management
    animations.js     // Animation controllers
  /api/
    configuration.js  // User-facing configuration API
    measurements.js   // Timing and measurement tools
  /data/
    presets.js       // Pre-built components
    challenges.js    // Challenge definitions
```

## 2. Component Specifications

### 2.1 Power Source Components

#### 2.1.1 Mainspring
```javascript
{
  type: 'mainspring',
  properties: {
    // Geometric Properties
    thickness: {
      value: 0.11,        // mm
      range: [0.05, 0.20],
      affects: ['torque', 'turns', 'reserve']
    },
    width: {
      value: 1.2,         // mm
      range: [0.8, 2.0],
      affects: ['torque', 'space']
    },
    length: {
      value: 450,         // mm
      range: [200, 600],
      affects: ['turns', 'reserve']
    },

    // Material Properties
    material: {
      options: ['carbon_steel', 'nivaflex', 'nivarox'],
      properties: {
        carbon_steel: {
          youngsModulus: 200,    // GPa
          yieldStrength: 1800,   // MPa
          density: 7850,         // kg/m³
          fatigueCycles: 10000,
          cost: 10
        },
        nivaflex: {
          youngsModulus: 215,
          yieldStrength: 2200,
          density: 8000,
          fatigueCycles: 50000,
          cost: 30
        },
        nivarox: {
          youngsModulus: 220,
          yieldStrength: 2400,
          density: 8100,
          fatigueCycles: 100000,
          cost: 50
        }
      }
    },

    // Attachment Properties
    arbor: {
      diameter: 1.5,      // mm
      hookType: 'T',     // T, hole, rivet
      slippage: 0.98      // efficiency factor
    },

    // Pre-tension
    pretension: {
      turns: 0.5,         // initial wind
      range: [0, 2],
      affects: ['minimum_torque', 'consistency']
    }
  },

  // Calculated Properties
  calculated: {
    maxTurns: (length, thickness, arborDiameter) => {
      const barrelRadius = Math.sqrt(length * thickness / Math.PI + Math.pow(arborDiameter/2, 2));
      return length / (2 * Math.PI * barrelRadius);
    },

    torqueCurve: (turns, material, thickness, width) => {
      const k = material.youngsModulus * thickness * Math.pow(width, 3) / (12 * length);
      const linearTorque = k * turns * 2 * Math.PI;
      const slipFactor = Math.max(0, 1 - Math.pow(turns/maxTurns, 3));
      return linearTorque * slipFactor;
    },

    storedEnergy: (turns) => {
      return integral(torqueCurve(t) * 2 * Math.PI, 0, turns);
    }
  }
}
```

#### 2.1.2 Barrel
```javascript
{
  type: 'barrel',
  properties: {
    // Dimensions
    diameter: {
      value: 10.5,        // mm
      range: [6, 16],
      constraint: 'must_fit_mainspring'
    },
    height: {
      value: 3.5,         // mm
      range: [2, 5]
    },
    wallThickness: {
      value: 0.4,         // mm
      range: [0.3, 0.6]
    },

    // Gear Properties
    teeth: {
      count: 80,
      module: 0.15,       // mm (tooth size)
      profileAngle: 20    // degrees
    },

    // Bearing
    arbor: {
      topPivot: {
        diameter: 0.15,   // mm
        jewel: 'ruby',
        oilType: '9010'
      },
      bottomPivot: {
        diameter: 0.15,
        jewel: 'ruby',
        oilType: '9010'
      }
    },

    // Ratchet Mechanism
    ratchet: {
      teeth: 60,
      clickSpring: {
        force: 0.02,      // N
        material: 'beryllium_copper'
      },
      efficiency: 0.98
    }
  }
}
```

### 2.2 Gear Train Components

#### 2.2.1 Center Wheel (Minutes)
```javascript
{
  type: 'center_wheel',
  properties: {
    // Wheel Properties
    wheel: {
      teeth: 80,
      module: 0.15,
      diameter: 12,       // mm
      thickness: 0.3,     // mm
      material: 'brass',
      weight: 0.082       // grams
    },

    // Pinion Properties
    pinion: {
      teeth: 10,
      module: 0.12,
      diameter: 1.2,
      leaves: 10,         // number of teeth on pinion
      material: 'steel'
    },

    // Bearings
    pivots: {
      top: {
        diameter: 0.12,
        jewel: 'ruby',
        capJewel: true,
        oilType: '9010'
      },
      bottom: {
        diameter: 0.12,
        jewel: 'ruby',
        capJewel: false,
        oilType: '9010'
      }
    },

    // Moment of Inertia
    inertia: {
      value: 8.5e-9,      // kg⋅m²
      calculated: (mass, radius) => 0.5 * mass * radius^2
    },

    // Friction
    friction: {
      bearing: 0.002,     // coefficient
      air: 0.0001,        // N⋅m⋅s/rad
      mesh: 0.03          // gear mesh loss percentage
    }
  },

  // Operational Properties
  operation: {
    rotationPeriod: 3600,  // seconds (1 hour)
    direction: 'clockwise',
    backlash: 0.02         // mm
  }
}
```

#### 2.2.2 Third Wheel
```javascript
{
  type: 'third_wheel',
  properties: {
    wheel: {
      teeth: 75,
      module: 0.14,
      diameter: 10.5,
      thickness: 0.25,
      material: 'brass',
      weight: 0.065
    },
    pinion: {
      teeth: 10,
      module: 0.11,
      diameter: 1.1
    },
    pivots: {
      top: { diameter: 0.10, jewel: 'ruby' },
      bottom: { diameter: 0.10, jewel: 'ruby' }
    },
    inertia: { value: 5.2e-9 },
    friction: {
      bearing: 0.002,
      air: 0.00008,
      mesh: 0.03
    }
  },
  operation: {
    rotationPeriod: 450,   // seconds (7.5 minutes)
    meshRatio: 7.5          // 75:10
  }
}
```

#### 2.2.3 Fourth Wheel (Seconds)
```javascript
{
  type: 'fourth_wheel',
  properties: {
    wheel: {
      teeth: 70,
      module: 0.13,
      diameter: 9.1,
      thickness: 0.22,
      material: 'brass',
      weight: 0.048
    },
    pinion: {
      teeth: 8,
      module: 0.10,
      diameter: 0.8,
      extended: true       // extends through dial for seconds hand
    },
    pivots: {
      top: { diameter: 0.08, jewel: 'ruby' },
      bottom: { diameter: 0.08, jewel: 'ruby' }
    },
    inertia: { value: 3.1e-9 },
    friction: {
      bearing: 0.0015,
      air: 0.00006,
      mesh: 0.03
    }
  },
  operation: {
    rotationPeriod: 60,    // seconds
    directDrive: true       // drives seconds hand directly
  }
}
```

#### 2.2.4 Escape Wheel
```javascript
{
  type: 'escape_wheel',
  properties: {
    // Wheel Geometry
    wheel: {
      teeth: 15,
      module: 0.25,
      diameter: 6.5,
      thickness: 0.18,
      material: 'steel',   // must be hard for impulse
      weight: 0.022
    },

    // Tooth Profile (Swiss lever)
    toothProfile: {
      type: 'club_tooth',
      liftAngle: 12,       // degrees
      lockAngle: 2,        // degrees
      impulseAngle: 8,     // degrees
      dropAngle: 1.5,      // degrees

      geometry: {
        tipRadius: 0.05,   // mm
        heelRadius: 0.08,  // mm
        flankAngle: 15     // degrees
      }
    },

    // Pinion
    pinion: {
      teeth: 8,
      module: 0.09,
      diameter: 0.72
    },

    // Special Properties
    pivots: {
      top: {
        diameter: 0.06,    // very fine for low friction
        jewel: 'ruby',
        capJewel: true,
        oilType: '9010'    // light oil for high speed
      },
      bottom: {
        diameter: 0.06,
        jewel: 'ruby',
        capJewel: true,
        oilType: '9010'
      }
    },

    inertia: { value: 1.8e-9 },

    // Critical for escapement function
    impulse: {
      energy: 2.5e-7,      // Joules per impulse
      efficiency: 0.45,    // typical lever escapement
      variation: 0.02      // impulse consistency
    }
  }
}
```

### 2.3 Escapement Components

#### 2.3.1 Pallet Fork
```javascript
{
  type: 'pallet_fork',
  properties: {
    // Fork Geometry
    geometry: {
      span: 3.8,           // mm (center to pallet stone)
      thickness: 0.25,     // mm
      material: 'steel',
      weight: 0.018        // grams
    },

    // Pallet Stones
    palletStones: {
      entry: {
        material: 'synthetic_ruby',
        width: 0.4,        // mm
        length: 1.2,       // mm
        angle: 75,         // degrees to fork axis
        friction: 0.15     // coefficient with escape wheel
      },
      exit: {
        material: 'synthetic_ruby',
        width: 0.4,
        length: 1.2,
        angle: 75,
        friction: 0.15
      }
    },

    // Fork Horns (for impulse pin)
    horns: {
      spacing: 0.6,        // mm
      depth: 1.5,          // mm
      notchAngle: 12       // degrees
    },

    // Dart (Safety)
    dart: {
      length: 0.8,         // mm
      width: 0.15,         // mm
      clearance: 0.05      // mm from roller
    },

    // Banking Pins
    banking: {
      leftAngle: 8,        // degrees from center
      rightAngle: 8,       // degrees from center
      material: 'steel',
      adjustable: true
    },

    // Pivots
    pivots: {
      top: { diameter: 0.08, jewel: 'ruby' },
      bottom: { diameter: 0.08, jewel: 'ruby' }
    },

    // Operational Parameters
    operation: {
      liftAngle: 52,       // total degrees of lift
      drawAngle: 12,       // degrees of draw
      dropAngle: 1.5,      // degrees of drop
      lockAngle: 2,        // degrees of lock

      // Safety margins
      shakeAngle: 2,       // degrees of safety
      hornClearance: 0.5,  // degrees

      // Efficiency
      efficiency: 0.45,    // typical for Swiss lever
      variation: 0.02      // consistency of operation
    }
  }
}
```

### 2.4 Regulator Components

#### 2.4.1 Balance Wheel
```javascript
{
  type: 'balance_wheel',
  properties: {
    // Wheel Structure
    rim: {
      diameter: 10,        // mm
      thickness: 0.4,      // mm
      width: 0.8,          // mm
      material: 'glucydur', // beryllium bronze alloy

      // Mass Distribution
      mass: 0.28,          // grams total
      distribution: 'peripheral', // peripheral, uniform, weighted

      // Adjustable Weights
      screws: {
        count: 4,          // number of timing screws
        mass: 0.003,       // grams each
        position: 'rim',
        material: 'gold',  // for fine adjustment
        thread: 'M0.5'
      },

      // Temperature Compensation
      bimetallic: false,   // modern watches use glucydur
      thermalExpansion: 0.000006 // per °C
    },

    // Spokes/Arms
    spokes: {
      count: 3,            // typically 2, 3, or 4
      width: 0.3,          // mm
      thickness: 0.2,      // mm
      aerodynamic: true    // shaped for low air resistance
    },

    // Hub (Collet)
    hub: {
      diameter: 1.2,       // mm
      height: 0.8,         // mm
      staffFit: 'friction', // friction or pinned
      material: 'brass'
    },

    // Balance Staff
    staff: {
      diameter: 0.10,      // mm at pivots
      totalLength: 4.5,    // mm
      material: 'steel',

      pivots: {
        top: {
          diameter: 0.07,  // mm - very fine
          shape: 'conical',
          jewel: 'ruby',
          capJewel: true,
          shockProtection: 'incabloc',
          oilType: '9010'
        },
        bottom: {
          diameter: 0.07,
          shape: 'conical',
          jewel: 'ruby',
          capJewel: true,
          shockProtection: 'incabloc',
          oilType: '9010'
        }
      },

      // Roller for escapement
      roller: {
        diameter: 2.2,     // mm
        material: 'steel',
        impulsePin: {
          diameter: 0.15,  // mm
          length: 0.4,     // mm
          material: 'ruby',
          position: 0       // degrees from center
        },
        safetyRoller: {
          diameter: 1.8,   // mm
          notchWidth: 0.3, // mm for dart
          notchDepth: 0.2  // mm
        }
      }
    },

    // Moment of Inertia (critical for timing)
    inertia: {
      value: 1.15e-8,      // kg⋅m² (typical for 21,600 vph)
      calculated: (mass, radius, distribution) => {
        if (distribution === 'peripheral') {
          return mass * radius * radius;
        } else if (distribution === 'uniform') {
          return 0.5 * mass * radius * radius;
        } else {
          return customDistribution(mass, radius);
        }
      },

      // Poise (balance)
      poiseError: 0.001,   // grams⋅mm maximum imbalance
      dynamicPoise: true   // checked in multiple positions
    },

    // Operational Parameters
    operation: {
      nominalFrequency: 3, // Hz (21,600 vph)
      amplitude: {
        target: 280,       // degrees
        minimum: 250,      // degrees (low power)
        maximum: 310       // degrees (risk of overbanking)
      },

      // Q Factor (quality)
      qFactor: 300,         // oscillation quality

      // Air Resistance
      airFriction: {
        linear: 0.00001,   // N⋅m⋅s/rad
        quadratic: 0.000001 // N⋅m⋅s²/rad²
      }
    }
  }
}
```

#### 2.4.2 Hairspring (Balance Spring)
```javascript
{
  type: 'hairspring',
  properties: {
    // Material Properties
    material: {
      type: 'nivarox',     // nivarox, elinvar, silicon
      properties: {
        nivarox: {
          youngsModulus: 215, // GPa
          density: 8000,      // kg/m³
          thermalCoef: 0.000006, // per °C
          magneticSusceptible: false,
          cost: 50
        },
        elinvar: {
          youngsModulus: 200,
          density: 7800,
          thermalCoef: 0.00001,
          magneticSusceptible: true,
          cost: 30
        },
        silicon: {
          youngsModulus: 185,
          density: 2330,
          thermalCoef: 0.000002,
          magneticSusceptible: false,
          cost: 200
        }
      }
    },

    // Geometry
    geometry: {
      thickness: 0.03,     // mm
      width: 0.12,         // mm
      activeLength: 180,   // mm
      totalCoils: 12,      // number

      // Archimedes vs Breguet curve
      curve: 'archimedes', // archimedes, breguet

      // Terminal Curve (Breguet overcoil)
      overcoil: {
        type: 'breguet',   // none, breguet, phillips
        height: 0.8,       // mm above main coils
        angle: 220         // degrees of curve
      },

      // Attachment Points
      innerAttachment: {
        type: 'collet',    // collet, pinned
        diameter: 0.8,     // mm
        triangular: true   // triangular collet for self-centering
      },

      outerAttachment: {
        type: 'stud',      // stud, mobile stud
        adjustable: true,  // for regulation
        pinning: 'double'  // single, double
      }
    },

    // Spring Constant
    springConstant: {
      value: 3.5e-7,       // N⋅m/rad
      calculated: (E, I, L) => {
        // E = Young's modulus
        // I = moment of inertia of cross-section
        // L = active length
        const I = (width * Math.pow(thickness, 3)) / 12;
        return (E * I) / L;
      }
    },

    // Regulation
    regulation: {
      regulatorPins: {
        spacing: 0.4,      // mm
        effectiveLength: 'variable', // changes with pin position
        range: 15          // seconds/day adjustment range
      },

      // Fine tuning
      fineAdjustment: {
        type: 'swan_neck',  // swan_neck, eccentric, screw
        range: 2,          // seconds/day
        resolution: 0.1    // seconds/day per adjustment
      }
    },

    // Isochronism (timing consistency across amplitudes)
    isochronism: {
      error: 0.5,          // seconds/day per 10° amplitude
      correction: 'breguet_overcoil',

      // Position errors
      positionVariation: {
        horizontal: 0,     // reference position
        vertical: 2,       // seconds/day difference
        inverted: 3        // seconds/day difference
      }
    }
  }
}
```

### 2.5 Motion Works Components

#### 2.5.1 Cannon Pinion
```javascript
{
  type: 'cannon_pinion',
  properties: {
    // Geometry
    geometry: {
      outerDiameter: 1.8,  // mm
      innerDiameter: 0.8,  // mm (fits on center wheel)
      height: 3.5,         // mm
      teeth: 12,           // drives minute wheel
      module: 0.12
    },

    // Friction Fit
    friction: {
      slippingTorque: 0.0003, // N⋅m
      runningFriction: 0.0001, // N⋅m
      material: 'brass',
      surface: 'polished'
    },

    // Hand Mounting
    handMount: {
      type: 'press_fit',
      diameter: 0.25,      // mm (minute hand hole)
      height: 1.5          // mm above dial
    }
  }
}
```

#### 2.5.2 Hour Wheel
```javascript
{
  type: 'hour_wheel',
  properties: {
    geometry: {
      teeth: 48,           // 12:1 reduction with cannon pinion
      module: 0.12,
      diameter: 5.76,
      thickness: 0.3,
      centralHole: 1.9     // mm (clearance for cannon pinion)
    },

    handMount: {
      pipe: {
        outerDiameter: 0.7, // mm
        innerDiameter: 0.45, // mm (hour hand hole)
        height: 2.0         // mm above dial
      }
    },

    friction: {
      bearing: 0.001,
      mesh: 0.02
    }
  }
}
```

### 2.6 Display Components

#### 2.6.1 Dial
```javascript
{
  type: 'dial',
  properties: {
    // Base Properties
    base: {
      diameter: 28,        // mm (for 34mm case)
      thickness: 0.4,      // mm
      material: 'brass',   // brass, silver, enamel

      // Feet for attachment
      feet: {
        count: 2,          // typically 2 or 4
        diameter: 0.8,     // mm
        position: [90, 270] // degrees
      }
    },

    // Surface Treatment
    surface: {
      finish: 'sunburst', // sunburst, matte, guilloche, enamel
      color: '#1a1a1a',   // hex color

      patterns: {
        sunburst: {
          center: [0, 0],
          intensity: 0.8,
          angleVariation: 2
        },
        guilloche: {
          pattern: 'barleycorn',
          depth: 0.02,
          spacing: 0.1
        }
      },

      coating: {
        type: 'lacquer',   // lacquer, pvd, galvanic
        thickness: 0.01,   // mm
        gloss: 0.7         // 0-1 scale
      }
    },

    // Indices/Markers
    indices: {
      type: 'applied',     // applied, printed, cut
      style: 'stick',      // stick, roman, arabic, dot

      hourMarkers: {
        count: 12,
        dimensions: {
          length: 2,       // mm
          width: 0.4,      // mm
          height: 0.3      // mm (for applied)
        },
        material: 'white_gold',
        finish: 'polished'
      },

      minuteMarkers: {
        count: 60,
        dimensions: {
          length: 0.5,
          width: 0.1
        },
        printed: true
      },

      // Luminescent material
      lume: {
        type: 'superluminova_c3',
        areas: ['hour_markers', 'hands'],
        intensity: {
          initial: 100,    // arbitrary units
          halfLife: 30     // minutes
        },
        color: {
          charged: '#90ff90',
          depleted: '#1a3a1a'
        }
      }
    },

    // Subdials (if any)
    subdials: {
      smallSeconds: {
        position: [0, -9], // mm from center
        diameter: 8,       // mm
        indices: 60,
        style: 'concentric_circles'
      }
    },

    // Windows
    windows: {
      date: {
        position: [7, 0],  // mm from center
        width: 4,
        height: 3,
        frameColor: '#ffffff',
        frameThickness: 0.1
      }
    },

    // Text/Logo
    text: {
      brand: {
        text: 'WATCHMAKER',
        position: [0, 6],
        font: 'helvetica',
        size: 1.2,         // mm
        color: '#ffffff'
      },
      model: {
        text: 'Precision',
        position: [0, 4],
        font: 'helvetica',
        size: 0.8,
        color: '#cccccc'
      }
    }
  }
}
```

#### 2.6.2 Hands
```javascript
{
  type: 'hands',
  properties: {
    // Hour Hand
    hour: {
      style: 'dauphine',   // dauphine, baton, leaf, mercedes

      geometry: {
        length: 9,         // mm from center
        width: {
          base: 1.5,       // mm at center
          middle: 0.8,     // mm at middle
          tip: 0.2         // mm at tip
        },
        thickness: 0.25,   // mm

        // Style-specific geometry
        dauphine: {
          facets: 2,       // number of facets
          angle: 15        // degrees of facet
        }
      },

      material: {
        type: 'steel',
        finish: 'polished',
        coating: 'rhodium',
        density: 7850,     // kg/m³

        // Calculated mass
        mass: 0.018        // grams
      },

      mounting: {
        hole: 0.45,        // mm diameter
        friction: 0.0002   // N⋅m required to move
      },

      balance: {
        centerOfMass: 4.5, // mm from center
        counterweight: false
      },

      lume: {
        coverage: 0.7,     // 70% of hand surface
        thickness: 0.05    // mm
      }
    },

    // Minute Hand
    minute: {
      style: 'dauphine',

      geometry: {
        length: 13,        // mm from center
        width: {
          base: 1.2,
          middle: 0.6,
          tip: 0.15
        },
        thickness: 0.22
      },

      material: {
        type: 'steel',
        finish: 'polished',
        coating: 'rhodium',
        mass: 0.022
      },

      mounting: {
        hole: 0.25,
        friction: 0.0001
      },

      balance: {
        centerOfMass: 6.5,
        counterweight: false
      }
    },

    // Second Hand
    second: {
      style: 'baton',

      geometry: {
        length: 14,        // mm from center
        width: 0.2,        // mm uniform
        thickness: 0.15,

        // Counterweight
        counterweight: {
          length: 3.5,     // mm
          mass: 0.004,     // grams
          shape: 'lollipop'
        }
      },

      material: {
        type: 'steel',
        finish: 'blued',   // heat blued
        mass: 0.008
      },

      mounting: {
        hole: 0.15,
        friction: 0.00005
      },

      balance: {
        centerOfMass: 0,  // perfectly balanced
        moment: 2.1e-10    // kg⋅m²
      },

      // Tip color (if different)
      tip: {
        length: 2,
        color: '#ff0000'
      }
    },

    // Aerodynamic Properties (affects power consumption)
    aerodynamics: {
      dragCoefficient: {
        hour: 0.3,
        minute: 0.25,
        second: 0.2
      },

      airResistance: (velocity, area, coefficient) => {
        const airDensity = 1.225; // kg/m³
        return 0.5 * airDensity * area * coefficient * velocity * velocity;
      }
    }
  }
}
```

### 2.7 Case Components

#### 2.7.1 Case
```javascript
{
  type: 'case',
  properties: {
    // Dimensions
    dimensions: {
      diameter: 39,        // mm
      thickness: 11.5,     // mm
      lugToLug: 47,       // mm
      lugWidth: 20        // mm (strap width)
    },

    // Materials
    material: {
      type: 'stainless_steel_316L',
      properties: {
        density: 7900,     // kg/m³
        hardness: 220,     // Vickers
        corrosion: 'excellent',
        magnetic: false,
        cost: 50
      },

      alternatives: {
        titanium: {
          density: 4500,
          hardness: 320,
          weight: 0.57,    // relative to steel
          cost: 200
        },
        gold_18k: {
          density: 15600,
          hardness: 180,
          weight: 1.97,
          cost: 5000
        },
        ceramic: {
          density: 3200,
          hardness: 1200,
          weight: 0.40,
          cost: 300
        }
      }
    },

    // Finish
    finish: {
      bezel: 'polished',
      sides: 'brushed',
      lugs: 'mixed',       // polished top, brushed sides

      techniques: {
        brushed: {
          grainDirection: 'horizontal',
          roughness: 0.8   // µm
        },
        polished: {
          roughness: 0.05,
          reflectivity: 0.9
        },
        sandblasted: {
          particleSize: 100, // µm
          roughness: 2.5
        }
      }
    },

    // Water Resistance
    waterResistance: {
      rating: 100,         // meters

      seals: {
        crystal: {
          type: 'compression',
          material: 'nitrile',
          thickness: 0.5
        },
        caseback: {
          type: 'o-ring',
          material: 'nitrile',
          diameter: 0.8
        },
        crown: {
          type: 'double_seal',
          material: 'nitrile'
        }
      }
    }
  }
}
```

#### 2.7.2 Crystal
```javascript
{
  type: 'crystal',
  properties: {
    material: {
      type: 'sapphire',
      properties: {
        hardness: 9,       // Mohs scale
        refractive: 1.77,
        transmission: 0.99, // light transmission
        cost: 100
      },

      alternatives: {
        mineral: {
          hardness: 7,
          refractive: 1.52,
          transmission: 0.92,
          cost: 20
        },
        acrylic: {
          hardness: 3,
          refractive: 1.49,
          transmission: 0.92,
          cost: 5,
          impact: 'excellent'
        }
      }
    },

    geometry: {
      diameter: 30,        // mm
      thickness: {
        center: 1.5,       // mm
        edge: 1.2          // mm
      },
      profile: 'domed',    // flat, domed, box

      dome: {
        height: 0.8,       // mm above flat
        curve: 'spherical' // spherical, cylindrical
      }
    },

    coating: {
      antiReflective: {
        type: 'double',    // none, single, double
        transmission: 0.995,
        color: 'blue',     // blue, purple, clear
        layers: 6
      },

      magnification: {
        dateWindow: 2.5,   // magnification factor
        type: 'cyclops'    // cyclops, integrated
      }
    }
  }
}
```

## 3. Physics Engine

### 3.1 Core Physics Equations

#### 3.1.1 Mechanical Energy Flow
```javascript
// Energy transfer through gear train
function calculateTorqueTransfer(inputTorque, gearRatio, efficiency) {
  const meshEfficiency = 0.97;  // typical gear mesh
  const bearingLoss = 0.99;     // jeweled bearing
  const totalEfficiency = meshEfficiency * bearingLoss * efficiency;

  return {
    outputTorque: inputTorque * gearRatio * totalEfficiency,
    powerLoss: inputTorque * (1 - totalEfficiency),
    speed: 1 / gearRatio
  };
}

// Mainspring torque curve
function mainspringTorque(turns, maxTurns, properties) {
  const { thickness, width, length, material } = properties;
  const E = material.youngsModulus * 1e9; // Convert GPa to Pa
  const I = (width * Math.pow(thickness, 3)) / 12;

  // Base torque (linear)
  const k = (E * I) / length;
  const linearTorque = k * turns * 2 * Math.PI;

  // S-curve modification for realism
  const normalized = turns / maxTurns;
  const sCurve = 1 - Math.pow(normalized - 0.5, 4) * 16;

  // Slipping factor at extremes
  const slipFactor = normalized < 0.1 ? normalized * 10 :
                     normalized > 0.9 ? (1 - normalized) * 10 : 1;

  return linearTorque * sCurve * slipFactor;
}
```

#### 3.1.2 Oscillator Dynamics
```javascript
// Balance wheel equation of motion
function balanceWheelDynamics(state, forces, properties) {
  const { angle, velocity } = state;
  const { hairspring, balance, friction } = properties;

  // Restoring force from hairspring
  const k = hairspring.springConstant;
  const springTorque = -k * angle;

  // Damping forces
  const airDamping = -friction.air * velocity;
  const bearingDamping = -friction.bearing * Math.sign(velocity);

  // Impulse from escapement (periodic)
  const impulse = calculateEscapementImpulse(angle, velocity);

  // Total acceleration
  const I = balance.inertia;
  const acceleration = (springTorque + airDamping + bearingDamping + impulse) / I;

  return {
    velocity: velocity + acceleration * dt,
    angle: angle + velocity * dt,
    amplitude: Math.max(Math.abs(angle)),
    frequency: 1 / (2 * Math.PI * Math.sqrt(I / k))
  };
}

// Isochronism error (timing vs amplitude)
function isochronismError(amplitude, hairspring) {
  // Simplified model: error increases with amplitude deviation
  const nominalAmplitude = 280; // degrees
  const deviation = amplitude - nominalAmplitude;

  // Breguet overcoil reduces error
  const correction = hairspring.overcoil ? 0.3 : 1.0;

  // Error in seconds/day
  return deviation * 0.02 * correction;
}
```

#### 3.1.3 Escapement Function
```javascript
function escapementCycle(escapeWheel, palletFork, balance) {
  const states = {
    LOCKED: 'locked',
    UNLOCKING: 'unlocking',
    IMPULSE: 'impulse',
    DROP: 'drop',
    LOCKING: 'locking'
  };

  let currentState = states.LOCKED;

  return {
    update(dt) {
      switch(currentState) {
        case states.LOCKED:
          // Escape wheel held by pallet stone
          if (balance.impulsePin.engaging) {
            currentState = states.UNLOCKING;
          }
          break;

        case states.UNLOCKING:
          // Balance lifts pallet via impulse pin
          const unlockAngle = palletFork.operation.liftAngle / 2;
          palletFork.rotate(unlockAngle);

          if (palletFork.angle >= unlockAngle) {
            currentState = states.IMPULSE;
          }
          break;

        case states.IMPULSE:
          // Escape wheel tooth slides on pallet, giving impulse
          const impulseForce = escapeWheel.torque * palletFork.geometry.span;
          balance.applyImpulse(impulseForce * palletFork.operation.efficiency);

          if (escapeWheel.toothCleared) {
            currentState = states.DROP;
          }
          break;

        case states.DROP:
          // Escape wheel drops to next tooth
          escapeWheel.rotate(360 / escapeWheel.teeth);

          if (escapeWheel.toothContact) {
            currentState = states.LOCKING;
          }
          break;

        case states.LOCKING:
          // Pallet stone locks escape wheel
          palletFork.snapToBank();
          currentState = states.LOCKED;
          break;
      }

      return {
        state: currentState,
        energy: calculateEnergyTransfer(),
        beatError: measureBeatError()
      };
    }
  };
}
```

### 3.2 Environmental Effects

#### 3.2.1 Temperature Effects
```javascript
function temperatureCompensation(temp, components) {
  const tempDelta = temp - 20; // °C from room temperature

  // Hairspring elasticity change
  const hairspring = components.hairspring;
  const tempCoef = hairspring.material.thermalCoef;
  const elasticityChange = 1 + (tempCoef * tempDelta);
  hairspring.springConstant *= elasticityChange;

  // Balance wheel expansion
  const balance = components.balance;
  const expansion = balance.rim.thermalExpansion * tempDelta;
  balance.inertia *= (1 + 2 * expansion); // I ∝ r²

  // Oil viscosity change
  const viscosityRatio = Math.exp(-0.03 * tempDelta);
  components.friction.bearing *= viscosityRatio;

  // Rate change in seconds/day
  const rateChange = calculateRateChange(elasticityChange, balance.inertia);
  return rateChange;
}
```

#### 3.2.2 Position Effects
```javascript
function positionError(orientation, balance) {
  const { x, y, z } = orientation; // gravity vector

  // Poise error (unbalanced weight)
  const poiseError = balance.poiseError;
  const gravityTorque = poiseError * 9.81 * Math.sqrt(x*x + y*y);

  // Friction variation in different positions
  const frictionMultiplier = z > 0.9 ? 1.0 :  // Dial up
                             z < -0.9 ? 1.1 : // Dial down
                             1.05;            // Vertical positions

  // Rate variation in seconds/day
  return {
    poiseEffect: gravityTorque * 86400 / (2 * Math.PI * balance.frequency),
    frictionEffect: (frictionMultiplier - 1) * 10
  };
}
```

### 3.3 Timing Measurement

#### 3.3.1 Timegrapher Simulation
```javascript
function timegrapherMeasurement(balance, escapement) {
  const measurements = [];
  const sampleRate = 1000; // Hz

  return {
    measure() {
      // Detect tick and tock sounds
      const tickTock = detectEscapementSound(escapement);

      if (tickTock) {
        measurements.push({
          time: performance.now(),
          type: tickTock,
          amplitude: balance.amplitude,
          period: balance.period
        });
      }

      // Calculate metrics when we have enough data
      if (measurements.length >= 10) {
        return {
          rate: calculateRate(),        // seconds/day fast/slow
          amplitude: averageAmplitude(), // degrees
          beatError: calculateBeatError() // ms difference
        };
      }
    },

    calculateRate() {
      // Compare actual frequency to nominal
      const periods = measurements.map(m => m.period);
      const avgPeriod = average(periods);
      const nominalPeriod = 1 / balance.nominalFrequency;
      const error = (avgPeriod - nominalPeriod) / nominalPeriod;
      return error * 86400; // Convert to seconds/day
    },

    calculateBeatError() {
      // Time difference between tick and tock
      const ticks = measurements.filter(m => m.type === 'tick');
      const tocks = measurements.filter(m => m.type === 'tock');
      const tickInterval = average(diff(ticks.map(t => t.time)));
      const tockInterval = average(diff(tocks.map(t => t.time)));
      return Math.abs(tickInterval - tockInterval);
    }
  };
}
```

## 4. Rendering System

### 4.1 Layer Architecture
```javascript
class RenderEngine {
  constructor(canvas) {
    this.layers = {
      background: new Layer(0), // Case, dial background
      movement: new Layer(1),   // Visible movement parts
      dial: new Layer(2),       // Dial details, indices
      hands: new Layer(3),      // All hands
      overlay: new Layer(4),    // Date window, complications
      effects: new Layer(5)     // Shadows, reflections, lume
    };

    this.renderer = new CanvasRenderer(canvas);
    this.animationLoop = new AnimationLoop(60); // 60 FPS target
  }

  render(components, state) {
    // Clear all layers
    this.layers.forEach(layer => layer.clear());

    // Render each component to appropriate layer
    this.renderCase(components.case, this.layers.background);
    this.renderDial(components.dial, this.layers.dial);
    this.renderMovement(components.movement, this.layers.movement);
    this.renderHands(components.hands, state, this.layers.hands);
    this.renderEffects(state, this.layers.effects);

    // Composite layers to canvas
    this.compositor.merge(this.layers, this.renderer);
  }
}
```

### 4.2 Material Rendering
```javascript
function renderMaterial(surface, material, lighting) {
  const techniques = {
    polished: (ctx, shape) => {
      // Metallic gradient for polished surfaces
      const gradient = ctx.createLinearGradient(0, 0, shape.width, 0);
      gradient.addColorStop(0, adjustBrightness(material.color, 1.5));
      gradient.addColorStop(0.5, material.color);
      gradient.addColorStop(1, adjustBrightness(material.color, 0.7));

      ctx.fillStyle = gradient;
      ctx.fill(shape.path);

      // Specular highlight
      const highlight = calculateSpecular(lighting, surface.normal);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255,255,255,${highlight * 0.3})`;
      ctx.fill(shape.path);
    },

    brushed: (ctx, shape) => {
      // Horizontal brush lines
      ctx.strokeStyle = adjustBrightness(material.color, 0.8);
      ctx.lineWidth = 0.01;

      for(let y = 0; y < shape.height; y += 0.05) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(shape.width, y + random(-0.01, 0.01));
        ctx.stroke();
      }
    },

    sunburst: (ctx, shape) => {
      // Radial lines from center
      const center = shape.center;
      const steps = 360;

      for(let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const intensity = 0.5 + 0.5 * Math.sin(angle * 100);

        ctx.strokeStyle = adjustBrightness(material.color, intensity);
        ctx.beginPath();
        ctx.moveTo(center.x, center.y);
        ctx.lineTo(
          center.x + Math.cos(angle) * shape.radius,
          center.y + Math.sin(angle) * shape.radius
        );
        ctx.stroke();
      }
    }
  };

  return techniques[surface.finish];
}
```

## 5. Validation System

### 5.1 Component Compatibility
```javascript
function validateConfiguration(components) {
  const errors = [];
  const warnings = [];

  // Check gear ratios
  const totalRatio = calculateTotalGearRatio(components);
  const targetRatio = components.balance.frequency * 2 * components.escapeWheel.teeth * 3600;

  if (Math.abs(totalRatio - targetRatio) > 0.01) {
    errors.push({
      type: 'GEAR_RATIO_ERROR',
      message: `Gear ratio ${totalRatio} doesn't match required ${targetRatio}`,
      severity: 'critical'
    });
  }

  // Check torque sufficiency
  const requiredTorque = calculateRequiredTorque(components);
  const availableTorque = components.mainspring.maxTorque;

  if (availableTorque < requiredTorque * 1.2) {
    warnings.push({
      type: 'LOW_TORQUE',
      message: 'Mainspring may not provide enough torque',
      severity: 'warning'
    });
  }

  // Check physical fit
  const movementSize = calculateMovementSize(components);
  if (movementSize.diameter > components.case.innerDiameter) {
    errors.push({
      type: 'SIZE_CONSTRAINT',
      message: 'Movement too large for case',
      severity: 'critical'
    });
  }

  return { valid: errors.length === 0, errors, warnings };
}
```

### 5.2 Performance Validation
```javascript
function validatePerformance(simulation, requirements) {
  const results = {
    accuracy: null,
    powerReserve: null,
    amplitude: null,
    beatError: null,
    passed: false
  };

  // Run simulation for 24 hours at 1000x speed
  simulation.run(24 * 3600, 1000);

  // Measure accuracy
  const drift = simulation.getTimeDrift();
  results.accuracy = {
    value: drift,
    spec: requirements.accuracy,
    passed: Math.abs(drift) <= requirements.accuracy
  };

  // Measure power reserve
  const runtime = simulation.getRunTime();
  results.powerReserve = {
    value: runtime / 3600,
    spec: requirements.powerReserve,
    passed: runtime >= requirements.powerReserve * 3600
  };

  // Check amplitude range
  const amplitudes = simulation.getAmplitudeHistory();
  results.amplitude = {
    min: Math.min(...amplitudes),
    max: Math.max(...amplitudes),
    spec: requirements.amplitudeRange,
    passed: amplitudes.every(a =>
      a >= requirements.amplitudeRange[0] &&
      a <= requirements.amplitudeRange[1]
    )
  };

  results.passed = Object.values(results)
    .filter(r => r && r.passed !== undefined)
    .every(r => r.passed);

  return results;
}
```

## 6. API Design

### 6.1 Configuration API
```javascript
class Watch {
  static configure(config) {
    const watch = new WatchInstance();

    // Validate and add components
    for (const [type, properties] of Object.entries(config)) {
      const component = ComponentFactory.create(type, properties);
      if (!component.validate()) {
        throw new Error(`Invalid ${type} configuration`);
      }
      watch.add(component);
    }

    // Build physics relationships
    watch.buildPhysicsGraph();

    // Start simulation
    watch.start();

    return watch;
  }

  static measure() {
    return {
      time: this.instance.getTime(),
      rate: this.instance.getRate(),
      amplitude: this.instance.getAmplitude(),
      powerReserve: this.instance.getPowerReserve()
    };
  }

  static adjust(component, property, value) {
    this.instance.components[component][property] = value;
    this.instance.recalculate();
  }

  static startTiming() {
    this.timingSession = {
      startTime: performance.now(),
      startSimTime: this.instance.getTime()
    };
  }

  static stopTiming() {
    const elapsed = performance.now() - this.timingSession.startTime;
    const simElapsed = this.instance.getTime() - this.timingSession.startSimTime;

    return {
      realTime: elapsed / 1000,
      watchTime: simElapsed,
      difference: simElapsed - (elapsed / 1000),
      dailyError: (simElapsed - elapsed/1000) * 86400 / (elapsed/1000)
    };
  }
}
```

## 7. Performance Optimizations

### 7.1 Simulation Optimization
```javascript
class OptimizedPhysics {
  constructor() {
    // Pre-calculate constants
    this.constants = new Float32Array(1000);

    // Use typed arrays for performance
    this.state = new Float64Array(100);

    // Separate fast and slow systems
    this.fastLoop = new FixedStepIntegrator(1/1000);  // 1kHz for oscillator
    this.slowLoop = new FixedStepIntegrator(1/10);    // 10Hz for gear train
  }

  update(dt) {
    // Run fast systems multiple times per frame
    const fastSteps = Math.floor(dt * 1000);
    for(let i = 0; i < fastSteps; i++) {
      this.updateOscillator(0.001);
    }

    // Run slow systems less frequently
    if (this.frameCount % 6 === 0) {
      this.updateGearTrain(0.1);
    }

    // Update rendering only at display rate
    if (this.frameCount % 1 === 0) {
      this.updateDisplay();
    }

    this.frameCount++;
  }
}
```

### 7.2 Rendering Optimization
```javascript
class RenderOptimization {
  constructor() {
    // Pre-render static elements
    this.staticCache = new Map();

    // Use dirty rectangles for partial updates
    this.dirtyRegions = [];

    // LOD system for different zoom levels
    this.lodLevels = [
      { distance: 0, detail: 'full' },
      { distance: 100, detail: 'medium' },
      { distance: 200, detail: 'low' }
    ];
  }

  render(components, state) {
    // Only render changed components
    for(const component of components) {
      if (component.hasChanged()) {
        this.renderComponent(component);
        this.markDirty(component.bounds);
      }
    }

    // Use cached renders for static elements
    for(const static of this.staticElements) {
      if (!this.staticCache.has(static.id)) {
        this.staticCache.set(static.id, this.prerenderStatic(static));
      }
      this.drawCached(this.staticCache.get(static.id));
    }
  }
}
```

## 8. Testing Framework

### 8.1 Component Tests
```javascript
class ComponentTestSuite {
  static testMainspring() {
    const mainspring = new Mainspring({
      thickness: 0.11,
      length: 450,
      material: 'nivaflex'
    });

    const tests = [
      {
        name: 'Torque Curve',
        test: () => {
          const torque5 = mainspring.getTorque(5);
          const torque10 = mainspring.getTorque(10);
          assert(torque10 > torque5, 'Torque should increase with turns');
          assert(torque10 < torque5 * 2.1, 'Torque should not be perfectly linear');
        }
      },
      {
        name: 'Energy Storage',
        test: () => {
          const energy = mainspring.getStoredEnergy(8);
          const expected = 0.025; // Joules
          assert(Math.abs(energy - expected) < 0.005, 'Energy calculation error');
        }
      }
    ];

    return runTests(tests);
  }
}
```

### 8.2 Integration Tests
```javascript
class IntegrationTests {
  static testCompleteWatch() {
    const watch = Watch.configure(PRESET_CONFIGURATIONS.basic);

    // Let it run for simulated hour
    watch.simulate(3600);

    const tests = [
      {
        name: 'Timekeeping Accuracy',
        test: () => {
          const error = watch.getTimingError();
          assert(Math.abs(error) < 30, `Timing error ${error}s/day exceeds limit`);
        }
      },
      {
        name: 'Power Reserve',
        test: () => {
          watch.simulate(36 * 3600); // 36 hours
          assert(watch.isRunning(), 'Watch stopped before minimum power reserve');
        }
      },
      {
        name: 'Amplitude Stability',
        test: () => {
          const amplitudes = watch.getAmplitudeHistory();
          const variation = Math.max(...amplitudes) - Math.min(...amplitudes);
          assert(variation < 30, `Amplitude variation ${variation}° too large`);
        }
      }
    ];

    return runTests(tests);
  }
}
```

## 9. Data Structures

### 9.1 Component Registry
```javascript
const COMPONENT_REGISTRY = {
  // Mechanical Components
  mainspring: {
    category: 'power',
    required: true,
    validates: ['thickness', 'length', 'material'],
    affects: ['torque', 'powerReserve']
  },

  centerWheel: {
    category: 'gearTrain',
    required: true,
    validates: ['teeth', 'module'],
    affects: ['minuteRotation', 'torqueTransfer']
  },

  balance: {
    category: 'regulator',
    required: true,
    validates: ['diameter', 'mass', 'inertia'],
    affects: ['frequency', 'amplitude', 'isochronism']
  },

  // Visual Components
  dial: {
    category: 'display',
    required: true,
    validates: ['diameter', 'style', 'indices'],
    affects: ['visibility', 'aesthetics']
  },

  hands: {
    category: 'display',
    required: true,
    validates: ['length', 'style', 'material'],
    affects: ['readability', 'powerConsumption', 'balance']
  }
};
```

### 9.2 Material Database
```javascript
const MATERIALS = {
  metals: {
    steel: {
      density: 7850,
      youngsModulus: 200,
      poissonRatio: 0.3,
      thermalExpansion: 11e-6,
      electricalResistivity: 6.9e-7,
      magneticPermeability: 100,
      hardness: 200,
      cost: 10
    },
    brass: {
      density: 8400,
      youngsModulus: 100,
      poissonRatio: 0.35,
      thermalExpansion: 19e-6,
      electricalResistivity: 6.2e-8,
      magneticPermeability: 1,
      hardness: 120,
      cost: 15
    },
    titanium: {
      density: 4500,
      youngsModulus: 110,
      poissonRatio: 0.33,
      thermalExpansion: 8.5e-6,
      electricalResistivity: 4.2e-7,
      magneticPermeability: 1,
      hardness: 320,
      cost: 100
    }
  },

  springs: {
    nivarox: {
      youngsModulus: 215,
      shearModulus: 85,
      density: 8000,
      thermalCoef: 0.6e-6,
      magneticSusceptible: false,
      fatigueCycles: 1e8,
      cost: 50
    },
    silicon: {
      youngsModulus: 185,
      shearModulus: 80,
      density: 2330,
      thermalCoef: 2e-6,
      magneticSusceptible: false,
      fatigueCycles: 1e10,
      cost: 200
    }
  },

  jewels: {
    ruby: {
      hardness: 9,
      friction: 0.15,
      thermalConductivity: 46,
      cost: 30
    },
    sapphire: {
      hardness: 9,
      friction: 0.14,
      thermalConductivity: 42,
      cost: 40
    }
  },

  lubricants: {
    oil_9010: {
      viscosity: 120,      // cSt at 20°C
      tempRange: [-30, 60],
      evaporationRate: 0.01, // %/year
      cost: 100
    },
    oil_9020: {
      viscosity: 80,
      tempRange: [-20, 50],
      evaporationRate: 0.02,
      cost: 80
    }
  }
};
```

## 10. Configuration Presets

### 10.1 Beginner Presets
```javascript
const BEGINNER_PRESETS = {
  simple_time_only: {
    mainspring: {
      thickness: 0.11,
      length: 400,
      material: 'carbon_steel'
    },
    centerWheel: {
      teeth: 80,
      module: 0.15
    },
    thirdWheel: {
      teeth: 75,
      module: 0.14
    },
    fourthWheel: {
      teeth: 70,
      module: 0.13
    },
    escapeWheel: {
      teeth: 15,
      toothProfile: 'club_tooth'
    },
    palletFork: {
      liftAngle: 52,
      material: 'steel',
      palletStones: 'ruby'
    },
    balance: {
      diameter: 10,
      mass: 0.28,
      frequency: 3  // 21,600 vph
    },
    hairspring: {
      material: 'nivarox',
      thickness: 0.03,
      activeLength: 180
    },
    dial: {
      style: 'classic',
      indices: 'stick',
      color: '#ffffff'
    },
    hands: {
      hour: { style: 'dauphine', material: 'steel' },
      minute: { style: 'dauphine', material: 'steel' },
      second: { style: 'baton', material: 'steel' }
    },
    case: {
      diameter: 39,
      material: 'steel',
      thickness: 11
    }
  }
};
```

### 10.2 Advanced Challenges
```javascript
const ADVANCED_CHALLENGES = {
  ultra_thin: {
    requirements: {
      maxThickness: 3.5,    // mm total movement
      minPowerReserve: 40,  // hours
      maxDeviation: 10      // seconds/day
    },
    hints: [
      'Use larger diameter, thinner components',
      'Consider micro-rotor or peripheral winding',
      'Optimize gear train efficiency'
    ]
  },

  high_frequency: {
    requirements: {
      frequency: 5,         // Hz (36,000 vph)
      minAmplitude: 220,    // degrees
      minPowerReserve: 24   // hours
    },
    hints: [
      'Reduce balance inertia',
      'Increase mainspring torque',
      'Use low-friction materials'
    ]
  },

  chronometer: {
    requirements: {
      positions: ['DU', 'DD', 'V9', 'V3', 'V6', 'V12'],
      maxDeviation: 5,      // seconds/day average
      maxSpread: 8,         // seconds/day between positions
      minAmplitude: 250,
      temperatureRange: [8, 38] // °C
    }
  }
};
```