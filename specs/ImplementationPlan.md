# WatchMaker - Implementation Plan

## Executive Summary

This document outlines the implementation strategy for WatchMaker, a browser-based horological education simulator. The project will be developed in 14 days using pure JavaScript ES modules, with no build process or server requirements.

## Phase Overview

```
Week 1: Core Engine & Basic Functionality
├── Days 1-2: Project Setup & Core Loop
├── Days 3-4: Physics Engine Foundation
├── Days 5-6: Component System & Registry
└── Day 7: Visual Rendering Pipeline

Week 2: Features & Polish
├── Days 8-9: Configuration API & Validation
├── Days 10-11: User Interface & Controls
├── Days 12-13: Examples & Challenges
└── Day 14: Testing & Documentation
```

## Detailed Implementation Schedule

### Day 1: Project Foundation (8 hours)

#### Morning (4 hours)
- **Project Structure Setup**
  ```
  /WatchMaker/
    /index.html           # Entry point
    /app/
      /main.js           # Bootstrap
      /engine/           # Physics core
      /components/       # Component definitions
      /render/           # Rendering system
      /api/              # User-facing API
      /data/             # Presets and materials
    /assets/
      /fonts/            # Typography
      /textures/         # Visual assets
    /examples/           # User code examples
    /vendor/             # Third-party libs
    /specs/              # Documentation
  ```

- **Create index.html**
  ```html
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WatchMaker - Build Watches with Code</title>
    <style>
      body { margin: 0; background: #1a1a1a; color: #fff; }
      #canvas { display: block; margin: auto; }
      #controls { position: fixed; right: 0; top: 0; }
    </style>
  </head>
  <body>
    <canvas id="canvas"></canvas>
    <div id="controls"></div>
    <div id="console"></div>
    <script type="module" src="./app/main.js"></script>
  </body>
  </html>
  ```

- **Module System Setup**
  - Implement ES module loader
  - Create module registry
  - Setup dynamic imports for examples

#### Afternoon (4 hours)
- **Core Application Loop**
  ```javascript
  // app/main.js
  class WatchMaker {
    constructor() {
      this.engine = null;
      this.renderer = null;
      this.lastTime = 0;
      this.simSpeed = 1;
    }

    init() {
      this.setupCanvas();
      this.loadEngine();
      this.startLoop();
    }

    update(deltaTime) {
      const simDelta = deltaTime * this.simSpeed;
      this.engine?.update(simDelta);
      this.renderer?.render(this.engine.state);
    }

    loop(currentTime) {
      const deltaTime = currentTime - this.lastTime;
      this.lastTime = currentTime;
      this.update(deltaTime / 1000);
      requestAnimationFrame(this.loop.bind(this));
    }
  }
  ```

- **Basic Canvas Setup**
  - Initialize 2D context
  - Handle resize events
  - Setup coordinate system (mm to pixels)

- **Error Handling Framework**
  - Global error boundaries
  - User code sandboxing
  - Console output capture

### Day 2: Simulation Core (8 hours)

#### Morning (4 hours)
- **Time Management System**
  ```javascript
  class TimeManager {
    constructor() {
      this.simulationTime = 0;
      this.realTime = 0;
      this.speed = 1;
      this.paused = false;
    }

    update(deltaTime) {
      if (!this.paused) {
        this.realTime += deltaTime;
        this.simulationTime += deltaTime * this.speed;
      }
    }

    setSpeed(speed) {
      this.speed = Math.max(0.1, Math.min(10000, speed));
    }
  }
  ```

- **Fixed-Step Integrator**
  - Implement RK4 integration
  - Separate simulation from rendering
  - Ensure deterministic results

- **Event System**
  - Component communication bus
  - State change notifications
  - User interaction events

#### Afternoon (4 hours)
- **State Management**
  ```javascript
  class StateManager {
    constructor() {
      this.components = new Map();
      this.connections = [];
      this.history = [];
    }

    addComponent(id, component) {
      this.components.set(id, component);
      this.recordState();
    }

    connect(source, target, type) {
      this.connections.push({ source, target, type });
    }

    recordState() {
      if (this.history.length > 1000) {
        this.history.shift();
      }
      this.history.push(this.serialize());
    }
  }
  ```

- **Serialization System**
  - Component state export/import
  - Configuration saving
  - Undo/redo support

- **Performance Monitoring**
  - FPS counter
  - Simulation step timing
  - Memory usage tracking

### Day 3: Physics Engine - Part 1 (8 hours)

#### Morning (4 hours)
- **Torque Transfer System**
  ```javascript
  class TorqueSystem {
    calculateTransfer(input, ratio, efficiency) {
      const losses = {
        mesh: 0.03,      // 3% per gear mesh
        bearing: 0.01,   // 1% bearing friction
        air: 0.005       // 0.5% air resistance
      };

      const totalEfficiency = efficiency *
        (1 - losses.mesh) *
        (1 - losses.bearing) *
        (1 - losses.air);

      return {
        output: input * ratio * totalEfficiency,
        speed: 1 / ratio,
        powerLoss: input * (1 - totalEfficiency)
      };
    }
  }
  ```

- **Mainspring Model**
  - Torque curve calculation
  - Energy storage model
  - Unwinding simulation
  - Barrel rotation

- **Gear Train Mathematics**
  - Gear ratio calculations
  - Backlash simulation
  - Efficiency modeling

#### Afternoon (4 hours)
- **Friction Models**
  ```javascript
  class FrictionModel {
    static coulomb(normal, coefficient) {
      return normal * coefficient;
    }

    static viscous(velocity, coefficient) {
      return velocity * coefficient;
    }

    static stribeck(velocity, normal, params) {
      const { static, kinetic, stribeck, critical } = params;
      const exp = Math.exp(-(velocity / critical));
      return normal * (kinetic + (static - kinetic) * exp + stribeck * velocity);
    }
  }
  ```

- **Bearing Simulation**
  - Jewel bearing model
  - Oil film dynamics
  - Wear simulation (optional)

- **Inertia Calculations**
  - Component mass distribution
  - Rotational inertia
  - Angular momentum

### Day 4: Physics Engine - Part 2 (8 hours)

#### Morning (4 hours)
- **Oscillator Physics**
  ```javascript
  class Oscillator {
    constructor(inertia, springConstant, damping) {
      this.I = inertia;
      this.k = springConstant;
      this.c = damping;
      this.angle = 0;
      this.velocity = 0;
    }

    update(dt, impulse = 0) {
      // Spring force
      const springTorque = -this.k * this.angle;

      // Damping
      const dampingTorque = -this.c * this.velocity;

      // Total torque
      const totalTorque = springTorque + dampingTorque + impulse;

      // Angular acceleration
      const acceleration = totalTorque / this.I;

      // Integration (Verlet method for stability)
      const newAngle = this.angle + this.velocity * dt + 0.5 * acceleration * dt * dt;
      const newVelocity = this.velocity + acceleration * dt;

      this.angle = newAngle;
      this.velocity = newVelocity;

      return {
        amplitude: Math.abs(this.angle),
        frequency: Math.sqrt(this.k / this.I) / (2 * Math.PI)
      };
    }
  }
  ```

- **Escapement Mechanism**
  - Pallet fork geometry
  - Impulse delivery
  - Lock/unlock cycles
  - Drop and draw simulation

- **Balance Wheel Dynamics**
  - Amplitude calculation
  - Isochronism modeling
  - Beat error simulation

#### Afternoon (4 hours)
- **Environmental Effects**
  ```javascript
  class EnvironmentalEffects {
    temperature(components, temp) {
      const delta = temp - 20; // Reference temperature

      // Hairspring elasticity
      const material = components.hairspring.material;
      const tempCoef = MATERIALS[material].tempCoef;
      const elasticityFactor = 1 + tempCoef * delta;

      // Metal expansion
      const expansion = delta * 0.000011; // Steel expansion

      return {
        springConstant: components.hairspring.k * elasticityFactor,
        dimensions: components.map(c => c.size * (1 + expansion))
      };
    }

    position(orientation, balance) {
      const gravity = 9.81;
      const { x, y, z } = orientation;

      // Poise error effect
      const unbalance = balance.poiseError || 0;
      const gravityTorque = unbalance * gravity * Math.sqrt(x*x + y*y);

      return gravityTorque;
    }
  }
  ```

- **Magnetism Effects**
  - Field strength modeling
  - Material susceptibility
  - Demagnetization

- **Shock Protection**
  - Impact detection
  - Spring-loaded jewels
  - Damage thresholds

### Day 5: Component System (8 hours)

#### Morning (4 hours)
- **Component Base Class**
  ```javascript
  class Component {
    constructor(type, properties) {
      this.type = type;
      this.id = generateId();
      this.properties = this.validateProperties(properties);
      this.state = this.initializeState();
      this.connections = new Map();
    }

    validateProperties(props) {
      const schema = COMPONENT_SCHEMAS[this.type];
      return validateAgainstSchema(props, schema);
    }

    connect(target, connectionType) {
      this.connections.set(target.id, {
        target,
        type: connectionType,
        ratio: this.calculateRatio(target)
      });
    }

    update(dt, inputs) {
      // Override in subclasses
    }

    render(ctx, viewport) {
      // Override in subclasses
    }
  }
  ```

- **Component Factory**
  ```javascript
  class ComponentFactory {
    static registry = new Map();

    static register(type, componentClass) {
      this.registry.set(type, componentClass);
    }

    static create(type, properties) {
      const ComponentClass = this.registry.get(type);
      if (!ComponentClass) {
        throw new Error(`Unknown component type: ${type}`);
      }
      return new ComponentClass(properties);
    }
  }
  ```

- **Mechanical Components**
  - Mainspring implementation
  - Barrel implementation
  - Wheel implementations
  - Escapement implementation

#### Afternoon (4 hours)
- **Regulator Components**
  - Balance wheel implementation
  - Hairspring implementation
  - Regulator pins implementation

- **Display Components**
  - Dial implementation
  - Hands implementation
  - Subdials implementation

- **Case Components**
  - Case implementation
  - Crystal implementation
  - Crown implementation

### Day 6: Component Registry & Materials (8 hours)

#### Morning (4 hours)
- **Material Database**
  ```javascript
  const MATERIALS = {
    metals: {
      steel: {
        density: 7850,      // kg/m³
        youngsModulus: 200, // GPa
        yieldStrength: 250, // MPa
        thermalExpansion: 11e-6, // /°C
        magneticPerm: 100,
        hardness: 200,      // Vickers
        cost: 10,
        color: '#c0c0c0',
        finish: ['polished', 'brushed', 'sandblasted']
      },
      brass: {
        density: 8400,
        youngsModulus: 100,
        yieldStrength: 150,
        thermalExpansion: 19e-6,
        magneticPerm: 1,
        hardness: 120,
        cost: 15,
        color: '#b87333',
        finish: ['polished', 'brushed', 'aged']
      },
      // ... more materials
    },
    springs: {
      nivarox: {
        youngsModulus: 215,
        shearModulus: 85,
        density: 8000,
        tempCoef: 0.6e-6,
        magnetic: false,
        fatigue: 1e8,
        cost: 50
      },
      // ... more spring materials
    }
  };
  ```

- **Property Calculations**
  ```javascript
  class PropertyCalculator {
    static mass(volume, material) {
      return volume * MATERIALS[material].density / 1000;
    }

    static inertia(shape, mass, dimensions) {
      switch(shape) {
        case 'disk':
          return 0.5 * mass * Math.pow(dimensions.radius, 2);
        case 'ring':
          return mass * Math.pow(dimensions.radius, 2);
        case 'rod':
          return mass * Math.pow(dimensions.length, 2) / 12;
        default:
          return this.customInertia(shape, mass, dimensions);
      }
    }

    static springConstant(material, geometry) {
      const E = MATERIALS.springs[material].youngsModulus * 1e9;
      const { thickness, width, length } = geometry;
      const I = (width * Math.pow(thickness, 3)) / 12;
      return (E * I) / length;
    }
  }
  ```

- **Validation System**
  ```javascript
  class Validator {
    static validateComponent(component) {
      const errors = [];
      const warnings = [];

      // Check required properties
      const schema = COMPONENT_SCHEMAS[component.type];
      for (const [prop, rules] of Object.entries(schema)) {
        if (rules.required && !component.properties[prop]) {
          errors.push(`Missing required property: ${prop}`);
        }
      }

      // Check value ranges
      for (const [prop, value] of Object.entries(component.properties)) {
        const rules = schema[prop];
        if (rules.min && value < rules.min) {
          errors.push(`${prop} below minimum: ${value} < ${rules.min}`);
        }
        if (rules.max && value > rules.max) {
          errors.push(`${prop} above maximum: ${value} > ${rules.max}`);
        }
      }

      return { valid: errors.length === 0, errors, warnings };
    }
  }
  ```

#### Afternoon (4 hours)
- **Component Presets**
  ```javascript
  const PRESETS = {
    movements: {
      simple_3hz: {
        mainspring: { thickness: 0.11, length: 400, material: 'carbon_steel' },
        centerWheel: { teeth: 80, module: 0.15 },
        thirdWheel: { teeth: 75, module: 0.14 },
        fourthWheel: { teeth: 70, module: 0.13 },
        escapeWheel: { teeth: 15, profile: 'club' },
        palletFork: { liftAngle: 52, stones: 'ruby' },
        balance: { diameter: 10, frequency: 3 },
        hairspring: { material: 'nivarox', thickness: 0.03 }
      },
      high_beat_4hz: {
        // ... configuration for 28,800 vph movement
      },
      ultra_thin: {
        // ... configuration for <3mm movement
      }
    },
    dials: {
      classic_white: {
        base: { color: '#ffffff', finish: 'sunburst' },
        indices: { type: 'stick', material: 'gold', lume: true },
        hands: { style: 'dauphine', material: 'gold' }
      },
      sporty_black: {
        base: { color: '#1a1a1a', finish: 'matte' },
        indices: { type: 'arabic', material: 'steel', lume: true },
        hands: { style: 'mercedes', material: 'steel' }
      }
    }
  };
  ```

- **Component Relationships**
  ```javascript
  class ComponentGraph {
    constructor() {
      this.nodes = new Map();
      this.edges = [];
    }

    addComponent(component) {
      this.nodes.set(component.id, {
        component,
        inputs: [],
        outputs: []
      });
    }

    connect(source, target, type) {
      const edge = {
        source: source.id,
        target: target.id,
        type,
        ratio: this.calculateRatio(source, target)
      };

      this.edges.push(edge);
      this.nodes.get(source.id).outputs.push(edge);
      this.nodes.get(target.id).inputs.push(edge);
    }

    propagateTorque(sourceId, torque) {
      const visited = new Set();
      const queue = [{ id: sourceId, torque }];

      while (queue.length > 0) {
        const { id, torque } = queue.shift();
        if (visited.has(id)) continue;
        visited.add(id);

        const node = this.nodes.get(id);
        node.component.receiveTorque(torque);

        for (const edge of node.outputs) {
          const outputTorque = torque * edge.ratio * 0.97; // 3% loss
          queue.push({ id: edge.target, torque: outputTorque });
        }
      }
    }
  }
  ```

### Day 7: Rendering Pipeline (8 hours)

#### Morning (4 hours)
- **Canvas Layer System**
  ```javascript
  class LayerManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.layers = [];
      this.offscreenCanvases = new Map();
    }

    addLayer(name, zIndex) {
      const offscreen = document.createElement('canvas');
      offscreen.width = this.canvas.width;
      offscreen.height = this.canvas.height;

      const layer = {
        name,
        zIndex,
        canvas: offscreen,
        ctx: offscreen.getContext('2d'),
        dirty: true
      };

      this.layers.push(layer);
      this.layers.sort((a, b) => a.zIndex - b.zIndex);
      this.offscreenCanvases.set(name, layer);
    }

    render() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (const layer of this.layers) {
        if (layer.dirty) {
          this.renderLayer(layer);
          layer.dirty = false;
        }
        this.ctx.drawImage(layer.canvas, 0, 0);
      }
    }

    renderLayer(layer) {
      // Render specific layer content
      layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      // Actual rendering happens here
    }
  }
  ```

- **Coordinate System**
  ```javascript
  class CoordinateSystem {
    constructor(canvas, viewportMM) {
      this.canvas = canvas;
      this.viewportMM = viewportMM; // Real-world size in mm
      this.scale = 1;
      this.offset = { x: 0, y: 0 };
      this.updateTransform();
    }

    updateTransform() {
      const pixelsPerMM = Math.min(
        this.canvas.width / this.viewportMM.width,
        this.canvas.height / this.viewportMM.height
      );

      this.scale = pixelsPerMM;
      this.offset = {
        x: this.canvas.width / 2,
        y: this.canvas.height / 2
      };
    }

    toScreen(mmCoords) {
      return {
        x: mmCoords.x * this.scale + this.offset.x,
        y: -mmCoords.y * this.scale + this.offset.y // Flip Y axis
      };
    }

    toWorld(screenCoords) {
      return {
        x: (screenCoords.x - this.offset.x) / this.scale,
        y: -(screenCoords.y - this.offset.y) / this.scale
      };
    }
  }
  ```

- **Shape Rendering**
  ```javascript
  class ShapeRenderer {
    static circle(ctx, center, radius, style) {
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
      this.applyStyle(ctx, style);
    }

    static gear(ctx, center, radius, teeth, module) {
      const toothHeight = module * 2.25;
      const pitchRadius = radius;
      const baseRadius = radius - module;
      const tipRadius = radius + module;

      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const angle = (i / teeth) * Math.PI * 2;
        const nextAngle = ((i + 1) / teeth) * Math.PI * 2;
        const midAngle = (angle + nextAngle) / 2;

        // Draw tooth
        const x1 = center.x + Math.cos(angle) * baseRadius;
        const y1 = center.y + Math.sin(angle) * baseRadius;
        const x2 = center.x + Math.cos(angle) * tipRadius;
        const y2 = center.y + Math.sin(angle) * tipRadius;
        const x3 = center.x + Math.cos(midAngle) * tipRadius;
        const y3 = center.y + Math.sin(midAngle) * tipRadius;
        const x4 = center.x + Math.cos(nextAngle) * baseRadius;
        const y4 = center.y + Math.sin(nextAngle) * baseRadius;

        if (i === 0) ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.lineTo(x4, y4);
      }
      ctx.closePath();
    }

    static hand(ctx, center, length, width, style) {
      const { base, tip, type } = style;

      ctx.beginPath();
      switch(type) {
        case 'dauphine':
          ctx.moveTo(center.x - width.base/2, center.y);
          ctx.lineTo(center.x - width.tip/2, center.y - length);
          ctx.lineTo(center.x, center.y - length * 1.05);
          ctx.lineTo(center.x + width.tip/2, center.y - length);
          ctx.lineTo(center.x + width.base/2, center.y);
          break;
        case 'baton':
          ctx.rect(center.x - width/2, center.y, width, -length);
          break;
        // More hand styles...
      }
      ctx.closePath();
    }
  }
  ```

#### Afternoon (4 hours)
- **Material & Finish Rendering**
  ```javascript
  class MaterialRenderer {
    static metallic(ctx, shape, material, lighting) {
      const gradient = this.createMetallicGradient(ctx, shape, material);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Add specular highlights
      this.addSpecular(ctx, shape, lighting);
    }

    static brushed(ctx, shape, material, direction = 'horizontal') {
      const { bounds } = shape;
      ctx.save();
      ctx.clip();

      ctx.strokeStyle = material.color;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 0.5;

      const spacing = 0.5;
      if (direction === 'horizontal') {
        for (let y = bounds.top; y < bounds.bottom; y += spacing) {
          ctx.beginPath();
          ctx.moveTo(bounds.left, y);
          ctx.lineTo(bounds.right, y + Math.random() * 0.2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    static sunburst(ctx, center, radius, material) {
      const rays = 360;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2;
        const intensity = 0.5 + 0.5 * Math.sin(angle * 20);

        ctx.strokeStyle = this.adjustBrightness(material.color, intensity);
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(center.x, center.y);
        ctx.lineTo(
          center.x + Math.cos(angle) * radius,
          center.y + Math.sin(angle) * radius
        );
        ctx.stroke();
      }
    }
  }
  ```

- **Animation System**
  ```javascript
  class AnimationController {
    constructor() {
      this.animations = new Map();
      this.easings = {
        linear: t => t,
        easeInOut: t => t < 0.5 ? 2*t*t : -1+(4-2*t)*t,
        elastic: t => 0.04 * t / (--t) * Math.sin(25 * t)
      };
    }

    animate(target, property, from, to, duration, easing = 'linear') {
      const animation = {
        target,
        property,
        from,
        to,
        duration,
        elapsed: 0,
        easing: this.easings[easing]
      };

      this.animations.set(`${target.id}_${property}`, animation);
    }

    update(dt) {
      for (const [key, anim] of this.animations) {
        anim.elapsed += dt;
        const progress = Math.min(anim.elapsed / anim.duration, 1);
        const eased = anim.easing(progress);

        anim.target[anim.property] = anim.from + (anim.to - anim.from) * eased;

        if (progress >= 1) {
          this.animations.delete(key);
        }
      }
    }
  }
  ```

- **Effects Rendering**
  ```javascript
  class EffectsRenderer {
    static shadow(ctx, shape, offset, blur, color) {
      ctx.save();
      ctx.shadowOffsetX = offset.x;
      ctx.shadowOffsetY = offset.y;
      ctx.shadowBlur = blur;
      ctx.shadowColor = color;
      shape.render(ctx);
      ctx.restore();
    }

    static glow(ctx, shape, color, intensity) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = (1 - i/3) * intensity;
        ctx.strokeStyle = color;
        ctx.lineWidth = (i + 1) * 2;
        shape.stroke(ctx);
      }
      ctx.restore();
    }

    static reflection(ctx, shape, intensity) {
      const gradient = ctx.createLinearGradient(0, 0, 0, shape.height);
      gradient.addColorStop(0, `rgba(255,255,255,${intensity})`);
      gradient.addColorStop(0.5, `rgba(255,255,255,0)`);
      gradient.addColorStop(1, `rgba(255,255,255,0)`);

      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = gradient;
      shape.fill(ctx);
      ctx.restore();
    }
  }
  ```

### Day 8: Configuration API (8 hours)

#### Morning (4 hours)
- **User-Facing API**
  ```javascript
  class Watch {
    static instance = null;

    static configure(config) {
      this.instance = new WatchInstance();

      // Process configuration
      for (const [componentType, properties] of Object.entries(config)) {
        this.instance.addComponent(componentType, properties);
      }

      // Validate configuration
      const validation = this.instance.validate();
      if (!validation.valid) {
        throw new Error(`Configuration errors: ${validation.errors.join(', ')}`);
      }

      // Build physics graph
      this.instance.buildPhysicsGraph();

      return this.instance;
    }

    static add(component) {
      if (!this.instance) {
        this.instance = new WatchInstance();
      }
      return this.instance.addComponent(component.type, component);
    }

    static adjust(path, value) {
      const parts = path.split('.');
      let target = this.instance.components;

      for (let i = 0; i < parts.length - 1; i++) {
        target = target[parts[i]];
      }

      const property = parts[parts.length - 1];
      const oldValue = target[property];
      target[property] = value;

      this.instance.onPropertyChange(path, oldValue, value);
    }

    static run(speed = 1) {
      this.instance.simulation.start(speed);
    }

    static pause() {
      this.instance.simulation.pause();
    }

    static measure() {
      return this.instance.getMeasurements();
    }
  }
  ```

- **Configuration Builder**
  ```javascript
  class ConfigurationBuilder {
    constructor() {
      this.config = {};
    }

    addMainspring(properties) {
      this.config.mainspring = this.mergeWithDefaults('mainspring', properties);
      return this;
    }

    addGearTrain(preset = null) {
      if (preset) {
        this.config = { ...this.config, ...PRESETS.gearTrains[preset] };
      }
      return this;
    }

    addRegulator(frequency, properties = {}) {
      this.config.balance = {
        frequency,
        ...this.mergeWithDefaults('balance', properties)
      };
      this.config.hairspring = this.mergeWithDefaults('hairspring', properties.hairspring || {});
      return this;
    }

    build() {
      return this.config;
    }

    mergeWithDefaults(type, properties) {
      return { ...COMPONENT_DEFAULTS[type], ...properties };
    }
  }
  ```

- **Validation API**
  ```javascript
  class ValidationAPI {
    static checkConfiguration(config) {
      const results = {
        valid: true,
        errors: [],
        warnings: [],
        suggestions: []
      };

      // Check gear ratios
      const gearRatioCheck = this.validateGearRatios(config);
      results.errors.push(...gearRatioCheck.errors);
      results.warnings.push(...gearRatioCheck.warnings);

      // Check power flow
      const powerCheck = this.validatePowerFlow(config);
      results.errors.push(...powerCheck.errors);
      results.suggestions.push(...powerCheck.suggestions);

      // Check physical constraints
      const constraintCheck = this.validatePhysicalConstraints(config);
      results.errors.push(...constraintCheck.errors);

      results.valid = results.errors.length === 0;
      return results;
    }

    static validateGearRatios(config) {
      const targetRatio = this.calculateRequiredRatio(config);
      const actualRatio = this.calculateActualRatio(config);
      const error = Math.abs(targetRatio - actualRatio) / targetRatio;

      const results = { errors: [], warnings: [] };

      if (error > 0.01) {
        results.errors.push(`Gear ratio mismatch: ${error * 100}% error`);
      } else if (error > 0.001) {
        results.warnings.push(`Gear ratio slightly off: ${error * 100}% error`);
      }

      return results;
    }
  }
  ```

#### Afternoon (4 hours)
- **Measurement Tools**
  ```javascript
  class MeasurementTools {
    constructor(watchInstance) {
      this.watch = watchInstance;
      this.measurements = {
        rate: new RateMeasurement(),
        amplitude: new AmplitudeMeasurement(),
        beatError: new BeatErrorMeasurement(),
        powerReserve: new PowerReserveMeasurement()
      };
    }

    startTimegrapher() {
      return new Timegrapher(this.watch);
    }

    startTiming() {
      this.timingStart = {
        real: performance.now(),
        sim: this.watch.getTime()
      };
    }

    stopTiming() {
      const realElapsed = performance.now() - this.timingStart.real;
      const simElapsed = this.watch.getTime() - this.timingStart.sim;

      return {
        realTime: realElapsed / 1000,
        watchTime: simElapsed,
        error: simElapsed - realElapsed / 1000,
        dailyError: (simElapsed - realElapsed/1000) * 86400 / (realElapsed/1000)
      };
    }

    measurePowerReserve() {
      const startEnergy = this.watch.mainspring.energy;
      const runtime = this.simulateUntilStop();
      return runtime / 3600; // hours
    }
  }
  ```

- **Live Adjustment Interface**
  ```javascript
  class LiveAdjustment {
    constructor(watchInstance) {
      this.watch = watchInstance;
      this.adjustments = new Map();
    }

    createAdjuster(componentPath, property, range, callback) {
      const adjuster = {
        path: componentPath,
        property,
        range,
        value: this.getCurrentValue(componentPath, property),
        callback
      };

      this.adjustments.set(`${componentPath}.${property}`, adjuster);
      return adjuster;
    }

    adjust(path, value) {
      const adjuster = this.adjustments.get(path);
      if (!adjuster) return;

      // Validate range
      if (value < adjuster.range[0] || value > adjuster.range[1]) {
        throw new Error(`Value ${value} outside range [${adjuster.range}]`);
      }

      // Apply adjustment
      this.watch.setProperty(path, value);

      // Call callback
      if (adjuster.callback) {
        adjuster.callback(value);
      }

      // Re-measure
      return this.watch.getMeasurements();
    }
  }
  ```

### Day 9: Validation System (8 hours)

#### Morning (4 hours)
- **Component Compatibility**
  ```javascript
  class CompatibilityChecker {
    static check(components) {
      const results = {
        compatible: true,
        issues: []
      };

      // Check size constraints
      const sizeCheck = this.checkSizes(components);
      results.issues.push(...sizeCheck);

      // Check connection validity
      const connectionCheck = this.checkConnections(components);
      results.issues.push(...connectionCheck);

      // Check material compatibility
      const materialCheck = this.checkMaterials(components);
      results.issues.push(...materialCheck);

      results.compatible = results.issues.filter(i => i.severity === 'error').length === 0;
      return results;
    }

    static checkSizes(components) {
      const issues = [];
      const case = components.find(c => c.type === 'case');
      const movement = this.calculateMovementSize(components);

      if (movement.diameter > case.properties.innerDiameter) {
        issues.push({
          severity: 'error',
          message: `Movement (${movement.diameter}mm) too large for case (${case.properties.innerDiameter}mm)`
        });
      }

      if (movement.height > case.properties.innerHeight) {
        issues.push({
          severity: 'error',
          message: `Movement too thick for case`
        });
      }

      return issues;
    }
  }
  ```

- **Performance Validation**
  ```javascript
  class PerformanceValidator {
    constructor(requirements) {
      this.requirements = requirements;
    }

    validate(watchInstance) {
      const results = {
        passed: true,
        metrics: {}
      };

      // Run simulation
      const simResults = this.runSimulation(watchInstance);

      // Check accuracy
      results.metrics.accuracy = this.validateAccuracy(simResults);

      // Check power reserve
      results.metrics.powerReserve = this.validatePowerReserve(simResults);

      // Check amplitude
      results.metrics.amplitude = this.validateAmplitude(simResults);

      // Check beat error
      results.metrics.beatError = this.validateBeatError(simResults);

      results.passed = Object.values(results.metrics).every(m => m.passed);
      return results;
    }

    runSimulation(watch, duration = 86400) {
      const measurements = [];
      const dt = 0.001;
      const steps = duration / dt;

      for (let i = 0; i < steps; i++) {
        watch.update(dt);

        if (i % 1000 === 0) {
          measurements.push({
            time: i * dt,
            rate: watch.getRate(),
            amplitude: watch.getAmplitude(),
            beatError: watch.getBeatError()
          });
        }
      }

      return measurements;
    }
  }
  ```

- **Scoring System**
  ```javascript
  class ScoringSystem {
    static score(watchInstance, challenge) {
      const scores = {
        accuracy: 0,
        efficiency: 0,
        aesthetics: 0,
        innovation: 0,
        total: 0
      };

      // Accuracy scoring (40 points)
      const accuracy = this.scoreAccuracy(watchInstance, challenge);
      scores.accuracy = accuracy * 40;

      // Efficiency scoring (30 points)
      const efficiency = this.scoreEfficiency(watchInstance, challenge);
      scores.efficiency = efficiency * 30;

      // Aesthetics scoring (20 points)
      const aesthetics = this.scoreAesthetics(watchInstance);
      scores.aesthetics = aesthetics * 20;

      // Innovation scoring (10 points)
      const innovation = this.scoreInnovation(watchInstance, challenge);
      scores.innovation = innovation * 10;

      scores.total = scores.accuracy + scores.efficiency + scores.aesthetics + scores.innovation;

      return scores;
    }

    static scoreAccuracy(watch, challenge) {
      const requirement = challenge.requirements.accuracy;
      const actual = Math.abs(watch.getRate());

      if (actual <= requirement * 0.2) return 1.0;
      if (actual <= requirement * 0.5) return 0.9;
      if (actual <= requirement * 0.8) return 0.8;
      if (actual <= requirement) return 0.7;
      return Math.max(0, 1 - (actual - requirement) / requirement);
    }
  }
  ```

#### Afternoon (4 hours)
- **Challenge Validation**
  ```javascript
  class ChallengeValidator {
    constructor(challenge) {
      this.challenge = challenge;
      this.requirements = challenge.requirements;
      this.constraints = challenge.constraints;
    }

    validate(solution) {
      const results = {
        passed: false,
        score: 0,
        feedback: []
      };

      // Check hard requirements
      for (const [key, requirement] of Object.entries(this.requirements)) {
        const check = this.checkRequirement(key, requirement, solution);
        if (!check.passed) {
          results.feedback.push({
            type: 'error',
            message: check.message
          });
        }
      }

      // Check soft constraints
      for (const [key, constraint] of Object.entries(this.constraints)) {
        const check = this.checkConstraint(key, constraint, solution);
        if (!check.passed) {
          results.feedback.push({
            type: 'warning',
            message: check.message
          });
        }
      }

      // Calculate score
      results.score = this.calculateScore(solution);
      results.passed = results.feedback.filter(f => f.type === 'error').length === 0;

      return results;
    }
  }
  ```

- **Testing Framework**
  ```javascript
  class TestFramework {
    static runTests(watchInstance) {
      const tests = [
        this.testBasicOperation,
        this.testAccuracy,
        this.testPowerReserve,
        this.testPositionalVariation,
        this.testTemperatureVariation,
        this.testShockResistance
      ];

      const results = {
        passed: 0,
        failed: 0,
        tests: []
      };

      for (const test of tests) {
        try {
          const result = test(watchInstance);
          results.tests.push(result);
          if (result.passed) {
            results.passed++;
          } else {
            results.failed++;
          }
        } catch (error) {
          results.tests.push({
            name: test.name,
            passed: false,
            error: error.message
          });
          results.failed++;
        }
      }

      return results;
    }

    static testBasicOperation(watch) {
      const result = {
        name: 'Basic Operation',
        passed: true,
        details: []
      };

      // Test that watch runs
      watch.run(1);
      const time1 = watch.getTime();
      watch.simulate(1);
      const time2 = watch.getTime();

      if (time2 <= time1) {
        result.passed = false;
        result.details.push('Watch not advancing');
      }

      // Test amplitude
      const amplitude = watch.getAmplitude();
      if (amplitude < 200 || amplitude > 320) {
        result.passed = false;
        result.details.push(`Amplitude out of range: ${amplitude}°`);
      }

      return result;
    }
  }
  ```

### Day 10: User Interface (8 hours)

#### Morning (4 hours)
- **Control Panel**
  ```javascript
  class ControlPanel {
    constructor(container) {
      this.container = container;
      this.controls = new Map();
      this.build();
    }

    build() {
      this.createSpeedControl();
      this.createMeasurementDisplay();
      this.createAdjustmentControls();
      this.createTimingControls();
    }

    createSpeedControl() {
      const speedControl = document.createElement('div');
      speedControl.className = 'speed-control';
      speedControl.innerHTML = `
        <label>Simulation Speed</label>
        <input type="range" min="-2" max="4" value="0" step="0.1" id="speed-slider">
        <span id="speed-display">1×</span>
        <button id="pause-btn">⏸</button>
        <button id="play-btn">▶</button>
        <button id="step-btn">⏭</button>
      `;

      const slider = speedControl.querySelector('#speed-slider');
      slider.addEventListener('input', (e) => {
        const speed = Math.pow(10, parseFloat(e.target.value));
        Watch.setSpeed(speed);
        speedControl.querySelector('#speed-display').textContent =
          speed < 1 ? `1/${1/speed}×` : `${speed}×`;
      });

      this.container.appendChild(speedControl);
    }

    createMeasurementDisplay() {
      const display = document.createElement('div');
      display.className = 'measurements';
      display.innerHTML = `
        <div class="measurement">
          <label>Rate</label>
          <span id="rate">+0.0 s/d</span>
        </div>
        <div class="measurement">
          <label>Amplitude</label>
          <span id="amplitude">280°</span>
        </div>
        <div class="measurement">
          <label>Beat Error</label>
          <span id="beat-error">0.0 ms</span>
        </div>
        <div class="measurement">
          <label>Power Reserve</label>
          <span id="power-reserve">42h</span>
        </div>
      `;

      this.container.appendChild(display);
      this.startMeasurementUpdates();
    }

    startMeasurementUpdates() {
      setInterval(() => {
        const measurements = Watch.measure();
        document.getElementById('rate').textContent =
          `${measurements.rate >= 0 ? '+' : ''}${measurements.rate.toFixed(1)} s/d`;
        document.getElementById('amplitude').textContent =
          `${measurements.amplitude.toFixed(0)}°`;
        document.getElementById('beat-error').textContent =
          `${measurements.beatError.toFixed(1)} ms`;
        document.getElementById('power-reserve').textContent =
          `${measurements.powerReserve.toFixed(0)}h`;
      }, 100);
    }
  }
  ```

- **Interactive Adjustments**
  ```javascript
  class InteractiveAdjustments {
    constructor(container, watch) {
      this.container = container;
      this.watch = watch;
      this.adjusters = [];
    }

    addRegulatorAdjustment() {
      const adjuster = document.createElement('div');
      adjuster.className = 'adjuster';
      adjuster.innerHTML = `
        <label>Regulator Position</label>
        <input type="range" min="-5" max="5" value="0" step="0.1" id="regulator">
        <span id="regulator-value">0</span>
        <button id="reset-regulator">Reset</button>
      `;

      const slider = adjuster.querySelector('#regulator');
      slider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        this.watch.adjust('hairspring.activeLength', 180 + value);
        adjuster.querySelector('#regulator-value').textContent = value;

        // Show immediate effect
        this.showEffect('Rate', this.watch.getRate());
      });

      this.container.appendChild(adjuster);
    }

    addBeatErrorAdjustment() {
      const adjuster = document.createElement('div');
      adjuster.className = 'adjuster';
      adjuster.innerHTML = `
        <label>Beat Error Adjustment</label>
        <div class="beat-adjuster">
          <button id="beat-left">←</button>
          <span id="beat-display">0.0 ms</span>
          <button id="beat-right">→</button>
        </div>
      `;

      adjuster.querySelector('#beat-left').addEventListener('click', () => {
        this.watch.adjust('balance.studPosition', -0.1);
        this.updateBeatError();
      });

      adjuster.querySelector('#beat-right').addEventListener('click', () => {
        this.watch.adjust('balance.studPosition', 0.1);
        this.updateBeatError();
      });

      this.container.appendChild(adjuster);
    }
  }
  ```

#### Afternoon (4 hours)
- **Visualization Tools**
  ```javascript
  class Timegrapher {
    constructor(canvas, watch) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.watch = watch;
      this.data = [];
      this.maxPoints = 500;
    }

    start() {
      this.intervalId = setInterval(() => {
        this.measure();
        this.render();
      }, 20);
    }

    measure() {
      const tick = this.watch.getLastTick();
      const tock = this.watch.getLastTock();

      if (tick && tock) {
        const beatError = Math.abs(tick.time - tock.time);
        const rate = this.watch.getRate();

        this.data.push({
          time: Date.now(),
          rate,
          beatError,
          amplitude: this.watch.getAmplitude()
        });

        if (this.data.length > this.maxPoints) {
          this.data.shift();
        }
      }
    }

    render() {
      const { width, height } = this.canvas;
      this.ctx.clearRect(0, 0, width, height);

      // Draw grid
      this.drawGrid();

      // Draw rate line
      this.ctx.strokeStyle = '#00ff00';
      this.ctx.beginPath();
      for (let i = 0; i < this.data.length; i++) {
        const x = (i / this.maxPoints) * width;
        const y = height/2 - (this.data[i].rate * 10);
        if (i === 0) {
          this.ctx.moveTo(x, y);
        } else {
          this.ctx.lineTo(x, y);
        }
      }
      this.ctx.stroke();

      // Draw beat error dots
      this.ctx.fillStyle = '#ff0000';
      for (const point of this.data) {
        const x = (this.data.indexOf(point) / this.maxPoints) * width;
        const y = height/2 + (point.beatError * 100);
        this.ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    drawGrid() {
      this.ctx.strokeStyle = '#333';
      this.ctx.lineWidth = 0.5;

      // Horizontal lines
      for (let y = 0; y < this.canvas.height; y += 20) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(this.canvas.width, y);
        this.ctx.stroke();
      }

      // Center line
      this.ctx.strokeStyle = '#666';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(0, this.canvas.height / 2);
      this.ctx.lineTo(this.canvas.width, this.canvas.height / 2);
      this.ctx.stroke();
    }
  }
  ```

- **Console & Logging**
  ```javascript
  class Console {
    constructor(container) {
      this.container = container;
      this.messages = [];
      this.maxMessages = 100;
      this.build();
    }

    build() {
      this.container.innerHTML = `
        <div class="console-header">
          <span>Console</span>
          <button id="clear-console">Clear</button>
        </div>
        <div class="console-messages" id="console-messages"></div>
      `;

      document.getElementById('clear-console').addEventListener('click', () => {
        this.clear();
      });
    }

    log(message, type = 'info') {
      const entry = {
        time: new Date().toISOString(),
        message,
        type
      };

      this.messages.push(entry);
      if (this.messages.length > this.maxMessages) {
        this.messages.shift();
      }

      this.render();
    }

    error(message) {
      this.log(message, 'error');
    }

    warn(message) {
      this.log(message, 'warning');
    }

    render() {
      const container = document.getElementById('console-messages');
      container.innerHTML = this.messages.map(msg => `
        <div class="console-entry ${msg.type}">
          <span class="time">${msg.time.substr(11, 8)}</span>
          <span class="message">${msg.message}</span>
        </div>
      `).join('');

      container.scrollTop = container.scrollHeight;
    }

    clear() {
      this.messages = [];
      this.render();
    }
  }
  ```

### Day 11: Examples & Tutorials (8 hours)

#### Morning (4 hours)
- **Beginner Examples**
  ```javascript
  // examples/beginner/first_watch.js
  export default function() {
    // Lesson 1: Basic Watch Configuration
    Watch.configure({
      // Power source
      mainspring: {
        thickness: 0.11,  // mm - determines torque
        length: 450,      // mm - determines runtime
        material: 'carbon_steel'
      },

      // The center wheel rotates once per hour
      centerWheel: {
        teeth: 80,
        module: 0.15
      },

      // Gear reduction to seconds
      thirdWheel: {
        teeth: 75,
        module: 0.14
      },

      fourthWheel: {
        teeth: 70,
        module: 0.13
      },

      // Escapement controls release
      escapeWheel: {
        teeth: 15,
        profile: 'club'
      },

      palletFork: {
        liftAngle: 52,
        palletStones: 'ruby'
      },

      // Regulator determines frequency
      balance: {
        diameter: 10,      // mm
        mass: 0.28,        // grams
        frequency: 3       // Hz (21,600 vph)
      },

      hairspring: {
        material: 'nivarox',
        thickness: 0.03,   // mm
        activeLength: 180  // mm
      },

      // Visual elements
      dial: {
        style: 'classic',
        color: '#ffffff',
        indices: 'stick'
      },

      hands: {
        hour: { style: 'dauphine', material: 'steel' },
        minute: { style: 'dauphine', material: 'steel' },
        second: { style: 'baton', material: 'steel' }
      }
    });

    // Run the watch
    Watch.run();

    // Check measurements
    const measurements = Watch.measure();
    console.log(`Rate: ${measurements.rate} seconds/day`);
    console.log(`Amplitude: ${measurements.amplitude}°`);
  }
  ```

  ```javascript
  // examples/beginner/adjust_timing.js
  export default function() {
    // Start with a basic watch
    Watch.configure(PRESETS.basic_movement);

    // Run for a bit to measure
    Watch.run(100); // 100x speed
    Watch.simulate(10); // 10 seconds

    // Measure initial rate
    const initial = Watch.measure();
    console.log(`Initial rate: ${initial.rate} s/d`);

    // Adjust the hairspring to regulate
    if (initial.rate > 0) {
      // Running fast - make hairspring longer
      Watch.adjust('hairspring.activeLength', 182);
    } else {
      // Running slow - make hairspring shorter
      Watch.adjust('hairspring.activeLength', 178);
    }

    // Measure again
    Watch.simulate(10);
    const adjusted = Watch.measure();
    console.log(`Adjusted rate: ${adjusted.rate} s/d`);
  }
  ```

- **Interactive Tutorials**
  ```javascript
  class Tutorial {
    constructor(steps) {
      this.steps = steps;
      this.currentStep = 0;
    }

    start() {
      this.showStep(0);
    }

    showStep(index) {
      const step = this.steps[index];

      // Display instruction
      this.displayInstruction(step.instruction);

      // Highlight relevant UI elements
      this.highlightElements(step.highlights);

      // Set up validation
      this.validator = step.validate;

      // Wait for user action
      this.waitForCompletion(() => {
        this.onStepComplete();
      });
    }

    onStepComplete() {
      console.log(`Step ${this.currentStep + 1} complete!`);

      this.currentStep++;
      if (this.currentStep < this.steps.length) {
        this.showStep(this.currentStep);
      } else {
        this.onTutorialComplete();
      }
    }

    displayInstruction(text) {
      const modal = document.createElement('div');
      modal.className = 'tutorial-instruction';
      modal.innerHTML = `
        <p>${text}</p>
        <button id="tutorial-next">Continue</button>
      `;
      document.body.appendChild(modal);
    }
  }

  // Tutorial: Understanding Power Flow
  const powerFlowTutorial = new Tutorial([
    {
      instruction: "Add a mainspring to provide power",
      highlights: ['mainspring'],
      validate: () => Watch.instance?.components.has('mainspring')
    },
    {
      instruction: "Add a barrel to hold the mainspring",
      highlights: ['barrel'],
      validate: () => Watch.instance?.components.has('barrel')
    },
    {
      instruction: "Connect the center wheel - notice the speed reduction",
      highlights: ['centerWheel'],
      validate: () => Watch.instance?.components.has('centerWheel')
    },
    {
      instruction: "Run the simulation and watch the energy flow",
      highlights: ['play-button'],
      validate: () => Watch.instance?.simulation.running
    }
  ]);
  ```

#### Afternoon (4 hours)
- **Advanced Examples**
  ```javascript
  // examples/advanced/high_frequency.js
  export default function() {
    // Challenge: Build a 5Hz (36,000 vph) movement

    // High frequency requires:
    // 1. Lower balance wheel inertia
    // 2. Stronger mainspring
    // 3. Optimized escapement

    Watch.configure({
      // Stronger, thinner mainspring for more turns
      mainspring: {
        thickness: 0.09,   // Thinner = more turns
        length: 500,       // Longer for more energy
        material: 'nivarox' // Better material
      },

      // Standard gear train
      centerWheel: { teeth: 80, module: 0.14 },
      thirdWheel: { teeth: 75, module: 0.13 },
      fourthWheel: { teeth: 80, module: 0.12 }, // Note: 80 teeth for 5Hz

      // Optimized escapement
      escapeWheel: {
        teeth: 20,         // More teeth for 5Hz
        profile: 'club',
        material: 'silicon' // Lower friction
      },

      palletFork: {
        liftAngle: 48,     // Reduced for efficiency
        palletStones: 'synthetic_ruby',
        material: 'silicon'
      },

      // Smaller, lighter balance
      balance: {
        diameter: 8,       // Smaller diameter
        mass: 0.18,        // Much lighter
        frequency: 5,      // 5 Hz target
        screws: {
          count: 2,        // Fewer screws
          mass: 0.002
        }
      },

      // Thinner hairspring
      hairspring: {
        material: 'silicon', // Temperature stable
        thickness: 0.025,   // Thinner for high frequency
        activeLength: 150,  // Shorter for higher frequency
        overcoil: false     // Not needed at high frequency
      }
    });

    // Verify performance
    Watch.run(1000);
    Watch.simulate(10);

    const measurements = Watch.measure();

    if (Math.abs(measurements.frequency - 5) < 0.01) {
      console.log("✓ Achieved 5Hz!");
    } else {
      console.log(`Current frequency: ${measurements.frequency}Hz`);
      console.log("Hint: Adjust balance mass or hairspring length");
    }

    if (measurements.amplitude < 200) {
      console.log("⚠ Amplitude too low - increase mainspring torque");
    } else if (measurements.amplitude > 250) {
      console.log("✓ Good amplitude:", measurements.amplitude);
    }
  }
  ```

  ```javascript
  // examples/advanced/ultra_thin.js
  export default function() {
    // Challenge: Build movement < 3mm thick

    // Ultra-thin requires:
    // 1. Larger diameter, thinner components
    // 2. Peripheral or micro rotor (for automatic)
    // 3. Optimized gear train layout

    Watch.configure({
      // Wide, thin mainspring barrel
      mainspring: {
        thickness: 0.08,    // Very thin
        width: 1.5,         // Wider for torque
        length: 600,        // Longer in larger barrel
        barrelDiameter: 20  // Large diameter barrel
      },

      // Large, thin wheels
      centerWheel: {
        teeth: 120,         // More teeth, larger diameter
        module: 0.10,       // Smaller teeth
        thickness: 0.15     // Very thin
      },

      thirdWheel: {
        teeth: 100,
        module: 0.09,
        thickness: 0.12,
        position: 'offset'  // Not concentric for space
      },

      fourthWheel: {
        teeth: 90,
        module: 0.08,
        thickness: 0.10
      },

      // Minimal escapement
      escapeWheel: {
        teeth: 15,
        module: 0.15,
        thickness: 0.08
      },

      palletFork: {
        liftAngle: 45,      // Reduced for thin profile
        thickness: 0.15
      },

      // Large, thin balance
      balance: {
        diameter: 12,       // Larger for stability
        thickness: 0.2,     // Very thin rim
        mass: 0.25,
        frequency: 3
      },

      hairspring: {
        material: 'silicon',
        thickness: 0.02,    // Ultra thin
        activeLength: 200,
        flat: true          // No overcoil for height
      },

      // Thin case
      case: {
        thickness: 4.5,     // Total case thickness
        movementSpace: 2.8  // Available for movement
      }
    });

    // Check thickness
    const thickness = Watch.calculateThickness();

    if (thickness <= 3.0) {
      console.log(`✓ Success! Movement thickness: ${thickness}mm`);
    } else {
      console.log(`Current thickness: ${thickness}mm`);
      console.log("Hint: Reduce component thickness or overlap layout");
    }
  }
  ```

### Day 12: Challenges & Gamification (8 hours)

#### Morning (4 hours)
- **Challenge System**
  ```javascript
  class Challenge {
    constructor(config) {
      this.id = config.id;
      this.name = config.name;
      this.description = config.description;
      this.requirements = config.requirements;
      this.constraints = config.constraints;
      this.hints = config.hints;
      this.scoring = config.scoring;
    }

    evaluate(solution) {
      const results = {
        passed: false,
        score: 0,
        feedback: [],
        achievements: []
      };

      // Check requirements
      for (const [key, requirement] of Object.entries(this.requirements)) {
        const value = this.getValue(solution, key);
        const check = this.checkRequirement(requirement, value);

        if (!check.passed) {
          results.feedback.push({
            type: 'error',
            requirement: key,
            message: check.message,
            hint: this.hints[key]
          });
        } else {
          results.score += this.scoring[key] || 10;
        }
      }

      // Check bonus objectives
      for (const [key, bonus] of Object.entries(this.scoring.bonus || {})) {
        if (this.checkBonus(solution, key)) {
          results.score += bonus;
          results.achievements.push(key);
        }
      }

      results.passed = results.feedback.filter(f => f.type === 'error').length === 0;
      return results;
    }
  }

  // Challenge Library
  const CHALLENGES = {
    beginner: [
      new Challenge({
        id: 'first_tick',
        name: 'First Tick',
        description: 'Make a watch tick for the first time',
        requirements: {
          running: true,
          amplitude: { min: 200, max: 320 },
          frequency: { target: 3, tolerance: 0.1 }
        },
        hints: {
          amplitude: 'Check mainspring torque and balance wheel mass',
          frequency: 'Adjust hairspring length or balance wheel inertia'
        },
        scoring: {
          running: 50,
          amplitude: 30,
          frequency: 20
        }
      })
    ],

    intermediate: [
      new Challenge({
        id: 'chronometer',
        name: 'Chronometer Certification',
        description: 'Achieve chronometer-level accuracy',
        requirements: {
          accuracy: { max: 5 },          // ±5 s/day
          positions: ['DU', 'DD', 'CU'], // Multiple positions
          temperature: { range: [8, 38] },
          amplitude: { min: 250 },
          powerReserve: { min: 40 }
        },
        constraints: {
          maxComponents: 50,
          materials: ['standard']
        },
        scoring: {
          accuracy: 40,
          positions: 20,
          temperature: 20,
          amplitude: 10,
          powerReserve: 10,
          bonus: {
            underBudget: 20,
            allPositions: 30
          }
        }
      })
    ],

    expert: [
      new Challenge({
        id: 'tourbillon',
        name: 'Flying Tourbillon',
        description: 'Build a working tourbillon regulator',
        requirements: {
          rotating: true,
          period: 60,              // 1 minute rotation
          accuracy: { max: 10 },
          amplitude: { min: 240 },
          visible: true            // Must be visible through dial
        },
        hints: {
          rotating: 'The entire escapement must rotate',
          period: 'Use gear ratio to achieve 1 rpm',
          visible: 'Use skeleton dial or aperture'
        }
      })
    ]
  };
  ```

- **Progress Tracking**
  ```javascript
  class ProgressTracker {
    constructor() {
      this.data = this.load() || {
        challenges: {},
        achievements: [],
        statistics: {
          watchesBuilt: 0,
          totalTime: 0,
          bestAccuracy: null
        }
      };
    }

    recordChallenge(challengeId, result) {
      if (!this.data.challenges[challengeId]) {
        this.data.challenges[challengeId] = {
          attempts: 0,
          bestScore: 0,
          completed: false
        };
      }

      const record = this.data.challenges[challengeId];
      record.attempts++;
      record.bestScore = Math.max(record.bestScore, result.score);
      record.completed = record.completed || result.passed;

      // Check for new achievements
      this.checkAchievements(result);

      this.save();
    }

    checkAchievements(result) {
      const achievements = {
        firstWatch: () => this.data.statistics.watchesBuilt === 1,
        perfectScore: () => result.score === 100,
        speedDemon: () => result.completionTime < 60,
        efficient: () => result.powerReserve > 72,
        precise: () => Math.abs(result.accuracy) < 1
      };

      for (const [id, condition] of Object.entries(achievements)) {
        if (!this.data.achievements.includes(id) && condition()) {
          this.data.achievements.push(id);
          this.onAchievement(id);
        }
      }
    }

    onAchievement(id) {
      console.log(`🏆 Achievement Unlocked: ${ACHIEVEMENTS[id].name}`);
      // Show achievement notification
    }

    save() {
      localStorage.setItem('watchmaker_progress', JSON.stringify(this.data));
    }

    load() {
      const saved = localStorage.getItem('watchmaker_progress');
      return saved ? JSON.parse(saved) : null;
    }
  }
  ```

#### Afternoon (4 hours)
- **Leaderboards**
  ```javascript
  class Leaderboard {
    constructor() {
      this.entries = this.load() || [];
    }

    submit(challenge, score, solution) {
      const entry = {
        id: generateId(),
        challenge: challenge.id,
        score,
        player: this.getPlayerName(),
        date: Date.now(),
        solution: this.compressSolution(solution)
      };

      this.entries.push(entry);
      this.entries.sort((a, b) => b.score - a.score);
      this.save();

      return this.getRank(entry);
    }

    getRank(entry) {
      const challengeEntries = this.entries.filter(e => e.challenge === entry.challenge);
      return challengeEntries.indexOf(entry) + 1;
    }

    getTopScores(challengeId, limit = 10) {
      return this.entries
        .filter(e => e.challenge === challengeId)
        .slice(0, limit);
    }

    compressSolution(solution) {
      // Compress configuration for storage
      return btoa(JSON.stringify(solution));
    }

    save() {
      localStorage.setItem('watchmaker_leaderboard', JSON.stringify(this.entries));
    }

    load() {
      const saved = localStorage.getItem('watchmaker_leaderboard');
      return saved ? JSON.parse(saved) : null;
    }
  }
  ```

- **Achievement System**
  ```javascript
  const ACHIEVEMENTS = {
    // Progress achievements
    firstWatch: {
      name: "First Tick",
      description: "Build your first working watch",
      icon: "⌚",
      points: 10
    },
    tenWatches: {
      name: "Apprentice",
      description: "Build 10 working watches",
      icon: "👷",
      points: 25
    },

    // Skill achievements
    chronometer: {
      name: "Chronometer",
      description: "Achieve ±5 s/day accuracy",
      icon: "🎯",
      points: 50
    },
    ultraThin: {
      name: "Slim Profile",
      description: "Build movement under 3mm",
      icon: "📏",
      points: 40
    },

    // Discovery achievements
    overbanking: {
      name: "Too Much Energy",
      description: "Experience overbanking",
      icon: "⚡",
      points: 15
    },
    broken: {
      name: "Oops",
      description: "Break a component",
      icon: "💔",
      points: 5
    },

    // Master achievements
    perfect: {
      name: "Perfection",
      description: "0.0 s/day accuracy",
      icon: "💎",
      points: 100
    },
    allChallenges: {
      name: "Master Watchmaker",
      description: "Complete all challenges",
      icon: "👑",
      points: 200
    }
  };

  class AchievementManager {
    constructor() {
      this.unlocked = this.load() || [];
    }

    check(event, data) {
      const triggers = {
        watchComplete: ['firstWatch', 'tenWatches'],
        measurementTaken: ['chronometer', 'perfect'],
        componentBreak: ['broken'],
        challengeComplete: ['allChallenges']
      };

      const toCheck = triggers[event] || [];

      for (const achievementId of toCheck) {
        if (!this.unlocked.includes(achievementId)) {
          if (this.checkCondition(achievementId, data)) {
            this.unlock(achievementId);
          }
        }
      }
    }

    unlock(achievementId) {
      const achievement = ACHIEVEMENTS[achievementId];
      this.unlocked.push(achievementId);

      // Show notification
      this.showNotification(achievement);

      // Award points
      this.awardPoints(achievement.points);

      this.save();
    }

    showNotification(achievement) {
      const notification = document.createElement('div');
      notification.className = 'achievement-notification';
      notification.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-text">
          <div class="achievement-name">${achievement.name}</div>
          <div class="achievement-description">${achievement.description}</div>
        </div>
      `;

      document.body.appendChild(notification);

      setTimeout(() => {
        notification.classList.add('show');
      }, 100);

      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 500);
      }, 3000);
    }
  }
  ```

### Day 13: Testing & Optimization (8 hours)

#### Morning (4 hours)
- **Unit Tests**
  ```javascript
  // tests/unit/physics.test.js
  class PhysicsTests {
    static run() {
      const tests = [
        this.testMainspringTorque,
        this.testGearRatio,
        this.testEscapement,
        this.testOscillator,
        this.testFriction
      ];

      const results = [];
      for (const test of tests) {
        try {
          test();
          results.push({ name: test.name, passed: true });
        } catch (error) {
          results.push({
            name: test.name,
            passed: false,
            error: error.message
          });
        }
      }

      return results;
    }

    static testMainspringTorque() {
      const mainspring = new Mainspring({
        thickness: 0.11,
        length: 450,
        material: 'nivarox'
      });

      const torque1 = mainspring.getTorque(1);
      const torque5 = mainspring.getTorque(5);
      const torque10 = mainspring.getTorque(10);

      assert(torque5 > torque1, 'Torque should increase with turns');
      assert(torque10 > torque5, 'Torque should continue increasing');
      assert(torque10 < torque1 * 10, 'Torque should not be perfectly linear');
    }

    static testGearRatio() {
      const train = new GearTrain([
        { driver: 10, driven: 80 },  // 1:8
        { driver: 10, driven: 75 },  // 1:7.5
        { driver: 8, driven: 70 }    // 1:8.75
      ]);

      const totalRatio = train.getTotalRatio();
      const expected = 8 * 7.5 * 8.75; // 525

      assert(Math.abs(totalRatio - expected) < 0.01,
        `Ratio ${totalRatio} != ${expected}`);
    }
  }
  ```

- **Integration Tests**
  ```javascript
  class IntegrationTests {
    static async runAll() {
      const tests = [
        this.testCompleteWatch,
        this.testAccuracyTuning,
        this.testPowerReserve,
        this.testTemperatureStability
      ];

      for (const test of tests) {
        console.log(`Running ${test.name}...`);
        const result = await test();
        console.log(result.passed ? '✓' : '✗', test.name);
      }
    }

    static async testCompleteWatch() {
      const watch = Watch.configure(PRESETS.basic);

      // Run for 1 hour simulated
      watch.run(1000);
      await sleep(3600);
      watch.pause();

      const measurements = watch.measure();

      return {
        passed: measurements.amplitude > 250 &&
                measurements.amplitude < 310 &&
                Math.abs(measurements.rate) < 30,
        measurements
      };
    }

    static async testAccuracyTuning() {
      const watch = Watch.configure(PRESETS.basic);

      // Measure initial rate
      watch.run(1000);
      await sleep(10);
      const initial = watch.measure().rate;

      // Adjust regulator
      watch.adjust('hairspring.activeLength',
        initial > 0 ? 182 : 178);

      // Measure adjusted rate
      await sleep(10);
      const adjusted = watch.measure().rate;

      return {
        passed: Math.abs(adjusted) < Math.abs(initial),
        initial,
        adjusted
      };
    }
  }
  ```

#### Afternoon (4 hours)
- **Performance Optimization**
  ```javascript
  class PerformanceOptimizer {
    static profile() {
      const marks = {};

      // Profile different operations
      this.mark('start');

      const watch = Watch.configure(PRESETS.complex);
      this.mark('configuration');

      watch.run(10000);
      watch.simulate(1);
      this.mark('simulation_1s');

      watch.simulate(60);
      this.mark('simulation_1m');

      const measurements = watch.measure();
      this.mark('measurement');

      // Calculate durations
      const durations = {};
      let lastMark = marks.start;
      for (const [name, time] of Object.entries(marks)) {
        if (name !== 'start') {
          durations[name] = time - lastMark;
          lastMark = time;
        }
      }

      return durations;
    }

    static mark(name) {
      performance.mark(name);
    }

    static optimize() {
      // Use typed arrays for performance
      this.optimizeArrays();

      // Cache expensive calculations
      this.implementCaching();

      // Use web workers for heavy computation
      this.setupWebWorkers();
    }

    static optimizeArrays() {
      // Replace regular arrays with typed arrays
      class OptimizedState {
        constructor(size) {
          this.positions = new Float64Array(size);
          this.velocities = new Float64Array(size);
          this.accelerations = new Float64Array(size);
        }

        update(dt) {
          // SIMD-friendly operations
          for (let i = 0; i < this.positions.length; i++) {
            this.velocities[i] += this.accelerations[i] * dt;
            this.positions[i] += this.velocities[i] * dt;
          }
        }
      }
    }

    static implementCaching() {
      class CachedCalculations {
        constructor() {
          this.cache = new Map();
        }

        getTorque(mainspring, turns) {
          const key = `${mainspring.id}_${turns}`;

          if (!this.cache.has(key)) {
            const value = this.calculateTorque(mainspring, turns);
            this.cache.set(key, value);
          }

          return this.cache.get(key);
        }

        invalidate(mainspringId) {
          for (const key of this.cache.keys()) {
            if (key.startsWith(mainspringId)) {
              this.cache.delete(key);
            }
          }
        }
      }
    }
  }
  ```

- **Browser Compatibility**
  ```javascript
  class BrowserCompatibility {
    static check() {
      const features = {
        modules: 'noModule' in document.createElement('script'),
        canvas: !!document.createElement('canvas').getContext,
        localStorage: this.checkLocalStorage(),
        webgl: this.checkWebGL(),
        performance: 'performance' in window,
        promises: 'Promise' in window
      };

      const required = ['modules', 'canvas', 'localStorage'];
      const missing = required.filter(f => !features[f]);

      if (missing.length > 0) {
        this.showCompatibilityError(missing);
        return false;
      }

      return true;
    }

    static checkLocalStorage() {
      try {
        const test = '__test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
      } catch {
        return false;
      }
    }

    static checkWebGL() {
      const canvas = document.createElement('canvas');
      return !!(canvas.getContext('webgl') ||
                canvas.getContext('experimental-webgl'));
    }

    static showCompatibilityError(missing) {
      document.body.innerHTML = `
        <div class="compatibility-error">
          <h1>Browser Compatibility Issue</h1>
          <p>Your browser is missing required features:</p>
          <ul>
            ${missing.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <p>Please use a modern browser like Chrome, Firefox, or Safari.</p>
        </div>
      `;
    }
  }
  ```

### Day 14: Documentation & Polish (8 hours)

#### Morning (4 hours)
- **User Documentation**
  ```markdown
  # WatchMaker - User Guide

  ## Getting Started

  ### Opening the Application
  1. Download and extract the WatchMaker folder
  2. Double-click `index.html` to open in your browser
  3. No installation or server required!

  ### Your First Watch
  Start with the beginner example:

  ```javascript
  Watch.configure({
    mainspring: { thickness: 0.11, length: 450 },
    // ... basic components
  });
  Watch.run();
  ```

  ### Understanding Components

  #### Mainspring
  - **Thickness**: More thickness = more torque, fewer turns
  - **Length**: More length = more turns, longer runtime
  - **Material**: Affects elasticity and fatigue resistance

  #### Balance Wheel
  - **Diameter**: Larger = more stable, needs more power
  - **Mass**: Heavier = slower frequency, more stable
  - **Frequency**: Determines ticks per second

  #### Hairspring
  - **Thickness**: Thicker = stronger spring, faster rate
  - **Length**: Longer = weaker spring, slower rate
  - **Material**: Affects temperature stability

  ### Tuning Your Watch

  #### Adjusting Rate (Fast/Slow)
  - Watch running fast? Increase hairspring length
  - Watch running slow? Decrease hairspring length
  - Fine tune with regulator pins

  #### Improving Amplitude
  - Low amplitude? Increase mainspring torque
  - Or reduce balance wheel mass
  - Check for excessive friction

  #### Reducing Beat Error
  - Adjust stud position
  - Ensure pallet stones are symmetric
  - Check escapement geometry
  ```

- **API Documentation**
  ```javascript
  /**
   * WatchMaker API Documentation
   */

  /**
   * Configure and create a watch
   * @param {Object} config - Component configuration
   * @returns {WatchInstance} The configured watch
   *
   * @example
   * Watch.configure({
   *   mainspring: { thickness: 0.11, length: 450 },
   *   centerWheel: { teeth: 80, module: 0.15 }
   * });
   */
  Watch.configure(config);

  /**
   * Add a single component
   * @param {Object} component - Component definition
   *
   * @example
   * Watch.add({
   *   type: 'mainspring',
   *   thickness: 0.11,
   *   length: 450
   * });
   */
  Watch.add(component);

  /**
   * Adjust a component property
   * @param {string} path - Property path (dot notation)
   * @param {any} value - New value
   *
   * @example
   * Watch.adjust('hairspring.activeLength', 182);
   */
  Watch.adjust(path, value);

  /**
   * Run the simulation
   * @param {number} speed - Simulation speed multiplier
   *
   * @example
   * Watch.run(100); // Run at 100x speed
   */
  Watch.run(speed);

  /**
   * Get current measurements
   * @returns {Object} Current watch measurements
   *
   * @example
   * const data = Watch.measure();
   * // { rate: 5.2, amplitude: 285, beatError: 0.2 }
   */
  Watch.measure();
  ```

#### Afternoon (4 hours)
- **Final Polish**
  ```javascript
  class FinalPolish {
    static applyPolish() {
      this.addLoadingScreen();
      this.addKeyboardShortcuts();
      this.improveErrorMessages();
      this.addTooltips();
      this.optimizeAssets();
    }

    static addLoadingScreen() {
      const loader = document.createElement('div');
      loader.id = 'loader';
      loader.innerHTML = `
        <div class="loader-content">
          <div class="gear-animation">
            <svg viewBox="0 0 100 100">
              <!-- Animated gear SVG -->
            </svg>
          </div>
          <div class="loader-text">Loading WatchMaker...</div>
          <div class="loader-progress">
            <div class="progress-bar"></div>
          </div>
        </div>
      `;
      document.body.appendChild(loader);
    }

    static addKeyboardShortcuts() {
      const shortcuts = {
        ' ': () => Watch.togglePause(),
        'r': () => Watch.reset(),
        'm': () => this.toggleMeasurements(),
        't': () => this.toggleTimegrapher(),
        '1': () => Watch.setSpeed(1),
        '2': () => Watch.setSpeed(10),
        '3': () => Watch.setSpeed(100),
        '4': () => Watch.setSpeed(1000),
        'h': () => this.showHelp()
      };

      document.addEventListener('keydown', (e) => {
        const handler = shortcuts[e.key];
        if (handler && !e.target.matches('input, textarea')) {
          e.preventDefault();
          handler();
        }
      });
    }

    static improveErrorMessages() {
      window.addEventListener('error', (event) => {
        const error = event.error;
        const context = this.getErrorContext(error);
        const suggestion = this.getErrorSuggestion(error);

        Console.error(`
          Error: ${error.message}
          Location: ${context}
          Suggestion: ${suggestion}
        `);

        event.preventDefault();
      });
    }

    static getErrorSuggestion(error) {
      const suggestions = {
        'Cannot read property': 'Check that all required components are added',
        'Invalid configuration': 'Review component properties against documentation',
        'Gear ratio mismatch': 'Verify tooth counts give correct reduction',
        'No torque': 'Check mainspring is connected to barrel'
      };

      for (const [pattern, suggestion] of Object.entries(suggestions)) {
        if (error.message.includes(pattern)) {
          return suggestion;
        }
      }

      return 'Check the console for more details';
    }
  }
  ```

- **CSS Styling**
  ```css
  /* styles.css - Embedded in index.html */
  :root {
    --bg-primary: #1a1a1a;
    --bg-secondary: #2a2a2a;
    --text-primary: #ffffff;
    --text-secondary: #cccccc;
    --accent: #gold;
    --success: #4caf50;
    --warning: #ff9800;
    --error: #f44336;
  }

  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
  }

  #canvas {
    display: block;
    margin: auto;
    background: radial-gradient(circle at center, #2a2a2a 0%, #1a1a1a 100%);
    border: 2px solid #333;
    box-shadow: 0 0 20px rgba(0,0,0,0.5);
  }

  .control-panel {
    position: fixed;
    right: 0;
    top: 0;
    width: 300px;
    height: 100vh;
    background: var(--bg-secondary);
    padding: 20px;
    overflow-y: auto;
  }

  .measurement {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    margin: 5px 0;
    background: var(--bg-primary);
    border-radius: 5px;
  }

  .measurement label {
    color: var(--text-secondary);
    font-size: 12px;
    text-transform: uppercase;
  }

  .measurement span {
    color: var(--text-primary);
    font-weight: bold;
  }

  /* Animations */
  @keyframes gear-rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .gear-animation svg {
    animation: gear-rotate 2s linear infinite;
  }

  /* Tooltips */
  .tooltip {
    position: relative;
    display: inline-block;
    cursor: help;
  }

  .tooltip:hover::after {
    content: attr(data-tooltip);
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: var(--bg-primary);
    color: var(--text-primary);
    padding: 5px 10px;
    border-radius: 5px;
    white-space: nowrap;
    z-index: 1000;
  }
  ```

- **Final Testing & Packaging**
  ```javascript
  class FinalPackaging {
    static async package() {
      console.log('Starting final packaging...');

      // Run all tests
      await this.runAllTests();

      // Minify code (optional, keeping readable for education)
      // await this.minifyCode();

      // Generate documentation
      await this.generateDocs();

      // Create zip file
      await this.createZip();

      console.log('✓ WatchMaker ready for distribution!');
    }

    static async runAllTests() {
      const testSuites = [
        PhysicsTests,
        ComponentTests,
        RenderingTests,
        IntegrationTests,
        PerformanceTests
      ];

      for (const suite of testSuites) {
        const results = await suite.run();
        console.log(`${suite.name}: ${results.passed}/${results.total} passed`);
      }
    }

    static async generateDocs() {
      // Generate API docs from JSDoc comments
      // Generate user manual
      // Create example gallery
    }

    static async createZip() {
      console.log('Creating distribution package...');
      // Note: This would be done externally
      // Includes all files needed to run from file://
    }
  }
  ```

## Final Deliverables

### Complete File Structure
```
/WatchMaker/
├── index.html                    # Entry point
├── /app/
│   ├── main.js                  # Application bootstrap
│   ├── /engine/
│   │   ├── physics.js           # Physics simulation
│   │   ├── mechanical.js        # Mechanical movements
│   │   ├── quartz.js           # Quartz movements
│   │   └── hybrid.js           # Hybrid movements
│   ├── /components/
│   │   ├── registry.js         # Component registry
│   │   ├── mainspring.js       # Power components
│   │   ├── gears.js           # Gear train components
│   │   ├── escapement.js      # Escapement components
│   │   ├── regulator.js       # Balance and hairspring
│   │   └── display.js         # Visual components
│   ├── /render/
│   │   ├── canvas.js          # Canvas renderer
│   │   ├── layers.js          # Layer management
│   │   ├── materials.js       # Material rendering
│   │   └── animations.js      # Animation system
│   ├── /api/
│   │   ├── configuration.js   # User API
│   │   ├── measurement.js     # Measurement tools
│   │   └── validation.js      # Validation system
│   └── /data/
│       ├── materials.js       # Material database
│       ├── presets.js         # Component presets
│       └── challenges.js      # Challenge definitions
├── /examples/
│   ├── /beginner/
│   │   ├── first_watch.js     # First watch tutorial
│   │   ├── adjust_timing.js   # Basic adjustments
│   │   └── power_flow.js      # Understanding energy
│   ├── /intermediate/
│   │   ├── complications.js   # Adding complications
│   │   ├── chronograph.js     # Chronograph module
│   │   └── temperature.js     # Temperature compensation
│   └── /advanced/
│       ├── high_frequency.js  # 5Hz movement
│       ├── ultra_thin.js      # Sub-3mm movement
│       └── tourbillon.js      # Tourbillon implementation
├── /assets/
│   ├── /textures/             # Visual textures
│   ├── /fonts/                # Typography
│   └── /sounds/               # Optional sound effects
├── /vendor/                    # Third-party libraries (if any)
├── /docs/
│   ├── user-guide.md          # User documentation
│   ├── api-reference.md       # API documentation
│   └── examples.md            # Example explanations
└── README.md                   # Project overview
```

### Success Metrics

1. **Technical Success**
   - Runs from file:// without server
   - 60 FPS at 1× simulation speed
   - Accurate physics simulation
   - No memory leaks

2. **Educational Success**
   - Clear learning progression
   - Intuitive parameter relationships
   - Helpful error messages
   - Comprehensive documentation

3. **User Experience**
   - < 2 second load time
   - Responsive controls
   - Visual feedback for all actions
   - Save/load functionality

### Post-Launch Roadmap

1. **Week 1-2**: Bug fixes and performance optimization
2. **Week 3-4**: Additional challenges and examples
3. **Month 2**: Community features (sharing designs)
4. **Month 3**: Advanced complications (minute repeater, perpetual calendar)
5. **Future**: Mobile version, VR support