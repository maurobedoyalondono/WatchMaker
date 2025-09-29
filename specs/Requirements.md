# WatchMaker - Requirements Specification

## 1. Product Vision

WatchMaker is a browser-based educational simulator where absolute beginners learn mechanical engineering and horology principles by building functional watches through parameter configuration. Students discover physics relationships through experimentation, not programming loops or logic.

## 2. Core Requirements

### 2.1 Educational Goals
- **Zero Programming Knowledge Required**: Students configure parameters, not write algorithms
- **Discovery Through Experimentation**: Learn physics by observing cause and effect
- **Real-World Validation**: Use personal watch/phone timer to verify accuracy
- **Progressive Complexity**: Start with single components, build to complete watches
- **Immediate Visual Feedback**: See every parameter change affect the simulation

### 2.2 Technical Constraints
- **No Installation**: Runs from double-clicking index.html
- **No Server Required**: Pure client-side, file:// protocol
- **No Build Process**: ES Modules only, no transpilation
- **Offline Capable**: All resources vendored locally
- **Cross-Platform**: Modern browsers (Chrome, Firefox, Safari, Edge)

### 2.3 Performance Requirements
- **UI Rendering**: 60 FPS minimum at 1× speed
- **Simulation Speed**: 1× to 10,000× real-time
- **Component Count**: Support 50+ interactive parts
- **Accuracy**: ±0.001 seconds per day simulation precision
- **Load Time**: < 2 seconds from file open

## 3. User Experience Flow

### 3.1 Learning Progression

#### Stage 1: Power Source
- Student adds mainspring
- Observes energy storage and release
- Learns: thickness vs. torque, length vs. duration

#### Stage 2: Gear Train
- Adds wheels one by one
- Sees speed multiplication
- Learns: gear ratios, efficiency losses

#### Stage 3: Escapement
- Adds pallet fork and escape wheel
- Watches tick-tock motion
- Learns: energy regulation, beat rate

#### Stage 4: Oscillator
- Adds balance wheel and hairspring
- Sees oscillation begin
- Learns: frequency, amplitude, isochronism

#### Stage 5: Motion Works
- Adds hands and dial
- Times against real watch
- Learns: final accuracy tuning

#### Stage 6: Aesthetics
- Customizes appearance
- Balances beauty with function
- Learns: material properties affect performance

### 3.2 Interaction Model

```javascript
// Student writes configuration only
Watch.configure({
  mainspring: { thickness: 0.11, length: 450 },
  centerWheel: { teeth: 80, material: 'brass' },
  // ... more components
});

// System handles all physics simulation
```

### 3.3 Validation Methods

#### Real-Time Comparison
- **Start Timer**: Click when real watch second hand hits 12
- **Stop Timer**: Click again after 60 seconds
- **See Deviation**: "+2.3 seconds fast per minute"
- **Adjust**: Modify hairspring length
- **Retest**: Verify improvement

#### Built-in Measurements
- **Timegrapher**: Rate, amplitude, beat error visualization
- **Power Reserve**: Real-time energy depletion
- **Amplitude Scope**: Balance wheel swing angle
- **Torque Flow**: Animated power through train

## 4. Component Requirements

### 4.1 Mechanical Components

#### Power System
- **Mainspring**: Thickness, length, material, pre-tension
- **Barrel**: Diameter, arbor size, teeth count
- **Ratchet Wheel**: Click mechanism, winding efficiency

#### Gear Train
- **Center Wheel**: Minute display, first reduction
- **Third Wheel**: Intermediate reduction
- **Fourth Wheel**: Seconds display, escape driver
- **Escape Wheel**: Impulse delivery

#### Escapement
- **Pallet Fork**: Entry/exit stones, lift angle
- **Banking Pins**: Fork travel limits
- **Safety Features**: Dart, guard pin

#### Regulator
- **Balance Wheel**: Mass, diameter, moment of inertia
- **Hairspring**: Material, thickness, active length
- **Stud**: Fixed point, thermal compensation
- **Regulator Pins**: Fine adjustment range

#### Motion Works
- **Cannon Pinion**: Friction fit, hands mounting
- **Hour Wheel**: 12:1 reduction
- **Minute Wheel**: Intermediate coupling

### 4.2 Visual Components

#### Case
- **Materials**: Steel, titanium, gold, carbon
- **Finishes**: Polished, brushed, sandblasted
- **Sizes**: 34mm-44mm diameter
- **Shapes**: Round, tonneau, cushion, rectangular

#### Dial
- **Styles**: Time-only, chronograph, calendar
- **Textures**: Sunburst, guilloche, matte, enamel
- **Colors**: Full RGB spectrum
- **Indices**: Roman, Arabic, stick, dot
- **Lume**: Application areas, intensity

#### Hands
- **Styles**: Dauphine, leaf, baton, skeleton
- **Materials**: Steel, gold, aluminum, carbon
- **Lengths**: Proportional to dial radius
- **Lume**: Fill patterns, color options

#### Crystal
- **Materials**: Sapphire, mineral, acrylic
- **Shapes**: Flat, domed, box
- **Coatings**: AR, blue, magnification

### 4.3 Material Properties

Each material must define:
- **Density**: kg/m³ for weight calculation
- **Young's Modulus**: GPa for elasticity
- **Yield Strength**: MPa for failure points
- **Thermal Expansion**: ppm/°C
- **Cost**: Relative units for budgeting
- **Friction Coefficient**: For bearing losses
- **Magnetic Permeability**: For antimagnetic rating

## 5. Physics Simulation Requirements

### 5.1 Mechanical Simulation

#### Energy Transfer
- Mainspring torque curves (linear, S-curve)
- Gear mesh efficiency (97-99% per mesh)
- Bearing friction (jewel vs. plain)
- Air resistance on moving parts

#### Oscillator Dynamics
- Balance wheel equation of motion
- Hairspring restoring force
- Amplitude vs. rate relationship
- Isochronism errors

#### Environmental Effects
- Position-dependent gravity effects
- Temperature on hairspring elasticity
- Magnetism on ferrous components
- Shock on pivot integrity

### 5.2 Quartz Simulation

#### Crystal Oscillator
- 32.768 kHz nominal frequency
- Temperature coefficient curve
- Aging rate (ppm/year)
- Load capacitance tuning

#### Digital Division
- Binary counter chain verification
- Inhibition compensation
- Motor pulse generation

#### Stepper Motor
- Rotor inertia vs. pulse energy
- Minimum torque for hand driving
- Battery drain calculation

### 5.3 Hybrid Systems

- Mechanical base + electronic regulation
- Spring drive smooth sweep
- Chronograph module integration
- Power reserve indicators

## 6. Visual Rendering Requirements

### 6.1 Layer System

1. **Background Layer**: Case, bezel
2. **Dial Layer**: Base, subdials, text
3. **Movement Layer**: Visible components (skeleton)
4. **Hands Layer**: Hour, minute, second, complications
5. **Crystal Layer**: Reflections, magnification
6. **Effects Layer**: Shadows, lume glow

### 6.2 Animation Requirements

- **Smooth Motion**: 60 FPS hand sweep
- **Gear Meshing**: Visible tooth engagement
- **Balance Oscillation**: Accurate amplitude display
- **Mainspring Winding**: Barrel rotation animation
- **Chronograph**: Start/stop/reset animations

### 6.3 Visual Effects

- **Materials**: Metallic shine, brushing patterns
- **Lighting**: Dynamic highlights, shadows
- **Depth**: Parallax on layer movement
- **Aging**: Patina, wear patterns (optional)
- **Lume**: Glow intensity decay curve

## 7. Validation Requirements

### 7.1 Accuracy Testing

#### Timing Standards
- **Student Grade**: ±30 seconds/day
- **Standard Grade**: ±15 seconds/day
- **Chronometer Grade**: ±5 seconds/day
- **Observatory Grade**: ±2 seconds/day

#### Testing Positions
- Dial up
- Dial down
- Crown up
- Crown down
- Crown left
- Crown right

### 7.2 Performance Metrics

- **Power Reserve**: Minimum runtime hours
- **Amplitude**: Acceptable range (250°-310°)
- **Beat Error**: Maximum ms deviation
- **Rate Stability**: Variation across positions

### 7.3 Aesthetic Scoring

- **Proportion**: Golden ratio adherence
- **Balance**: Visual weight distribution
- **Contrast**: Legibility scoring
- **Harmony**: Color relationships
- **Craftsmanship**: Finishing quality

## 8. Challenge Requirements

### 8.1 Tutorial Challenges

1. **First Tick**: Make a mainspring unwind through one gear
2. **Gear Ratios**: Achieve exactly 60:1 reduction
3. **Tick-Tock**: Create 1-second intervals
4. **Temperature Stable**: Maintain rate ±5s/day from 5°C-35°C
5. **Power Reserve**: Achieve 48-hour runtime

### 8.2 Advanced Challenges

1. **Ultra-Thin**: Build movement < 3mm thick
2. **High Frequency**: 36,000 vph (5 Hz) movement
3. **Chronograph**: Add stopwatch function
4. **Perpetual Calendar**: Day/date/month/leap year
5. **Tourbillon**: Rotating escapement cage

### 8.3 Creative Challenges

1. **Design Contest**: Most beautiful watch
2. **Efficiency Contest**: Longest power reserve
3. **Accuracy Contest**: Closest to atomic time
4. **Innovation Contest**: Novel complications

## 9. Data Requirements

### 9.1 Component Library

Pre-defined realistic components with accurate specifications:
- 50+ hand designs with weights
- 30+ dial patterns with indices
- 20+ case shapes and sizes
- 15+ mainspring specifications
- 10+ escapement configurations

### 9.2 Material Database

Real-world material properties:
- Metals: Steel, brass, gold, titanium, aluminum
- Crystals: Quartz, ruby, sapphire
- Springs: Carbon steel, Nivarox, Elinvar, silicon
- Lubricants: 9010, 9020, Epilame
- Magnets: Neodymium, ferrite

### 9.3 Historical References

Famous movement specifications for comparison:
- ETA 2824-2 (workhorse automatic)
- Rolex 3135 (robust automatic)
- Seiko 7S26 (budget automatic)
- Valjoux 7750 (chronograph)
- Patek 240 (ultra-thin)

## 10. Accessibility Requirements

### 10.1 Visual Accessibility
- High contrast mode
- Colorblind-safe palettes
- Zoom up to 200% without breaking
- Screen reader descriptions

### 10.2 Input Accessibility
- Keyboard-only navigation
- Touch-friendly controls
- Customizable control sensitivity
- Pause/slow-motion for observation

### 10.3 Learning Accessibility
- Multiple difficulty levels
- Hints system
- Step-by-step tutorials
- Glossary of terms

## 11. Localization Requirements

### 11.1 Language Support
- English (primary)
- Spanish
- French
- German
- Japanese (future)

### 11.2 Cultural Considerations
- Metric and imperial units
- 12/24 hour time formats
- Date formats (MM/DD vs DD/MM)
- Currency for component costs

## 12. Quality Requirements

### 12.1 Simulation Accuracy
- Physics calculations accurate to 0.001%
- No accumulated floating-point errors
- Deterministic results (same input = same output)
- Validated against real watch measurements

### 12.2 Educational Value
- Clear cause-effect relationships
- No hidden "magic" in simulation
- All physics explicable
- Matches real watchmaking principles

### 12.3 User Experience
- Zero crashes or freezes
- Clear error messages
- Undo/redo support
- Auto-save progress

## 13. Success Criteria

### 13.1 Learning Outcomes
Students will be able to:
- Explain how mechanical watches work
- Calculate gear ratios for desired outcomes
- Understand energy transfer in mechanisms
- Debug timing issues systematically
- Balance competing design constraints

### 13.2 Engagement Metrics
- Average session time > 30 minutes
- Challenge completion rate > 60%
- Return rate next day > 40%
- Share/showcase rate > 20%

### 13.3 Technical Metrics
- Load time < 2 seconds
- No frame drops at 1× speed
- Memory usage < 500MB
- Works offline 100%

## 14. Future Expansion Requirements

### 14.1 Advanced Complications
- Minute repeater (chiming)
- Moon phase display
- Equation of time
- Split-seconds chronograph

### 14.2 Manufacturing Simulation
- Cost calculation
- Production time estimates
- Quality control testing
- Assembly difficulty rating

### 14.3 Social Features
- Share watch designs
- Time trial leaderboards
- Design competitions
- Collaborative builds

### 14.4 Educational Extensions
- Historical watch exploration
- Famous watchmaker profiles
- Manufacturing process videos
- Certificate of completion