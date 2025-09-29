# WatchMaker - Build Watches with Code

An educational browser-based watch simulator where you learn mechanical engineering by configuring watch parameters. No installation required - just open `index.html` in your browser!

## Quick Start

1. Open `index.html` in your browser (double-click the file)
2. The simulator loads with a formal dress watch by default
3. Try different samples using the "Samples" tab
4. Adjust simulation speed with the speed buttons
5. Use "Start Timer" to compare against your real watch

## Understanding Watch Components

### Mainspring (Power Source)
- **Thickness**: More thickness = more torque but fewer turns
- **Length**: More length = more turns and longer runtime
- **Material**: Affects elasticity and durability

### Balance Wheel (Oscillator)
- **Diameter**: Larger = more stable but needs more power
- **Mass**: Heavier = slower frequency, more stable
- **Frequency**: Determines ticks per second (3 Hz = 21,600 vph)

### Hairspring (Regulator)
- **Thickness**: Thicker = stronger spring, faster rate
- **Active Length**: Longer = weaker spring, slower rate
- **Material**: Affects temperature stability

## Sample Configurations

### 1. Formal Dress Watch
Elegant white dial with slim profile, 42-hour power reserve

### 2. Sports Chronograph
Robust black dial with subdials, 48-hour reserve, higher frequency

### 3. Basic Movement
Skeleton view to observe the movement operation

### 4. Date Complication
Classic watch with date window at 3 o'clock

### 5. Minimal Starter
Simplest configuration for experimenting

## Measurements Explained

- **Rate**: How fast/slow the watch runs (seconds/day)
  - Green: ±5 s/d (Chronometer grade)
  - Yellow: ±15 s/d (Good)
  - Red: >15 s/d (Needs adjustment)

- **Amplitude**: Balance wheel swing angle (degrees)
  - Ideal: 250-310°
  - Low (<220°): Not enough power
  - High (>330°): Risk of overbanking

- **Beat Error**: Time difference between tick and tock (ms)
  - Good: <0.5 ms
  - Acceptable: <1.0 ms
  - Needs adjustment: >1.0 ms

- **Power Reserve**: Hours of runtime remaining

## Tuning Your Watch

### Watch Running Fast?
- Increase hairspring active length
- Reduce balance wheel frequency
- Add mass to balance wheel

### Watch Running Slow?
- Decrease hairspring active length
- Increase balance wheel frequency
- Reduce balance wheel mass

### Low Amplitude?
- Increase mainspring thickness
- Reduce balance wheel mass
- Check for excessive friction

### Poor Power Reserve?
- Use longer mainspring
- Reduce friction losses
- Optimize gear ratios

## Code Examples

### Basic Configuration
```javascript
Watch.configure({
    mainspring: { thickness: 0.11, length: 450 },
    balance: { diameter: 10, frequency: 3 },
    hairspring: { thickness: 0.03, activeLength: 180 },
    escapement: { teeth: 15 },
    gearTrain: {
        centerWheel: { teeth: 80 },
        thirdWheel: { teeth: 75 },
        fourthWheel: { teeth: 70 },
        escapeWheel: { teeth: 15 }
    }
});
```

### Adjusting Rate
```javascript
Watch.adjust('hairspring.activeLength', 182);
```

### Taking Measurements
```javascript
const measurements = Watch.measure();
console.log(`Rate: ${measurements.rate} s/day`);
```

## Technical Details

- Pure JavaScript ES Modules
- No server or build process required
- Runs entirely in the browser
- Physics simulation at 60 FPS
- Simulation speed: 0.1× to 1000×

## Learning Path

1. Start with the Minimal Starter to understand basics
2. Try adjusting hairspring length to change rate
3. Experiment with different mainspring thicknesses
4. Build a high-frequency (5 Hz) movement
5. Create your own custom configuration

## Browser Requirements

- Modern browser (Chrome, Firefox, Safari, Edge)
- ES Module support
- Canvas API
- Local file access (file:// protocol)

## License

Educational use only. Learn, experiment, and discover the art of horology!