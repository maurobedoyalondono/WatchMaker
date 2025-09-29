# How to Run WatchMaker

## Quick Start

1. **Start the web server:**
   ```bash
   cd /home/negrito/src/projects/WatchMaker
   python3 -m http.server 8000
   ```

2. **Open your browser to:**
   ```
   http://localhost:8000
   ```

## How to Use the Watch Simulator

### 1. The Watch Starts Automatically
- When you open the page, a formal dress watch loads by default
- The watch should be running at 1× speed
- You'll see the second hand moving

### 2. Control the Watch

**Play/Pause:**
- Click **▶ Play** to start the watch
- Click **⏸ Pause** to stop it

**Speed Control:**
- Click speed buttons (0.1×, 1×, 10×, 100×, 1000×)
- Higher speeds make the watch run faster for testing

### 3. Try Different Samples

Click the **Samples** tab and select:
- **Formal Dress Watch** - Elegant white dial
- **Sports Chronograph** - Black dial, high-frequency
- **Basic Movement** - See the gears (skeleton view)
- **Date Complication** - Watch with date window
- **Minimal Starter** - Simplest configuration

### 4. Monitor Performance

The **Monitor** tab shows:
- **Rate**: How fast/slow the watch runs (green = good)
- **Amplitude**: Balance wheel swing (should be 250-310°)
- **Beat Error**: Timing consistency
- **Power Reserve**: Hours remaining

### 5. Timing Verification

To test accuracy against your real watch:
1. Click **Start Timer** when your watch second hand hits 12
2. Wait 60 seconds (real time)
3. Click **Stop Timer** when it hits 12 again
4. See the daily error calculation

## What You Should See

### Visual Elements:
- **Case**: Metallic bezel around the watch
- **Dial**: White (formal), Black (sports), or transparent (skeleton)
- **Hands**: Moving hour, minute, and second hands
- **Indices**: Hour markers and minute dots
- **Date Window**: (on advanced model) at 3 o'clock

### Hand Movement:
- **Second hand**: Smooth sweep or tick based on frequency
- **Minute hand**: Moves once per minute
- **Hour hand**: Completes rotation in 12 hours

### Console Messages:
- "WatchMaker initialized ✓"
- "Formal Dress Watch loaded successfully ✓"
- "Watch is running at 1× speed"

## Troubleshooting

### If the watch isn't moving:
1. Click the **▶ Play** button
2. Make sure a sample is loaded (check console)
3. Refresh the page and wait for initialization

### If you see CORS errors:
- You MUST use a web server (python3 -m http.server)
- Cannot open index.html directly from file://

### If hands aren't visible:
- Try loading a different sample
- Check browser console for errors
- Make sure JavaScript is enabled

## Understanding the Physics

The watch simulation includes:
- **Mainspring torque** decreasing as it unwinds
- **Gear ratios** accurately calculated
- **Balance oscillation** at specified frequency
- **Power reserve** depleting over time
- **Temperature effects** (in advanced mode)

## Adjusting Parameters

While the watch is running, you can:
1. Change simulation speed to see effects faster
2. Load different samples to compare
3. Monitor measurements in real-time
4. Time against your real watch

## Educational Value

Notice how:
- Different materials affect performance
- Mainspring thickness changes power
- Balance frequency affects accuracy
- Hand weight impacts power consumption

---

**Enjoy exploring mechanical horology through code!**