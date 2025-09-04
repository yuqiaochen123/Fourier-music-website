# Fourier Music Explorer

**A Mathematical Journey Through Sound**

An interactive web application that analyzes audio frequencies using Fast Fourier Transform (FFT) and explores the mathematical foundations of music theory. Perfect for demonstrating the intersection of pure mathematics, signal processing, and musical acoustics.

## 🚀 Live Demo

**Deployed on Netlify:** [fourier-music-explorer.netlify.app](https://fourier-music-explorer.netlify.app)

## ✨ Features

### 🎵 Interactive Tools
- **Real-Time Spectrum Analyzer** - Live FFT analysis with note detection
- **Musical Interval Calculator** - Explore frequency ratios and tuning mathematics  
- **Beat Frequency Generator** - Demonstrate wave interference patterns

### 📚 Mathematical References
- **Fourier Analysis** - Complete mathematical theory with derivations
- **Equal Temperament** - Tuning system mathematics and historical development
- **Beat Frequency & Wave Interference** - Wave superposition and trigonometric identities
- **Logarithmic Scales & Perception** - Psychophysics and information theory

## 🛠 Technology Stack

- **Frontend:** Pure HTML5, CSS3, JavaScript (ES6+)
- **Audio Processing:** Web Audio API with AnalyserNode for FFT
- **Visualization:** Chart.js for real-time spectrum plotting
- **Mathematics:** MathJax for LaTeX equation rendering
- **Deployment:** Netlify with optimized caching and security headers

## 🧮 Mathematical Concepts Demonstrated

### Core Mathematics
- **Fast Fourier Transform (FFT)** - O(N log N) frequency domain analysis
- **Complex Analysis** - Euler's formula and trigonometric identities  
- **Linear Algebra** - Signal processing and transformation matrices
- **Differential Equations** - Wave equations and harmonic analysis
- **Group Theory** - Musical interval mathematics and symmetry
- **Information Theory** - Logarithmic scales and optimal encoding
- **Number Theory** - Equal temperament and irrational approximations

### Applications
- **Signal Processing** - Digital filter design and spectral analysis
- **Acoustics** - Musical instrument physics and room acoustics
- **Psychoacoustics** - Human auditory perception and Weber-Fechner law
- **Engineering** - Audio compression, noise reduction, and synthesis

## 🎯 Educational Value

This project demonstrates:
- **Mathematical Rigor** - University-level proofs and derivations
- **Interdisciplinary Connections** - Music, physics, engineering, and computer science
- **Historical Context** - Mathematical development from Fourier to modern DSP
- **Practical Applications** - Real-world engineering and scientific uses
- **Interactive Learning** - Hands-on exploration of abstract mathematical concepts

## 🔧 Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/fourier-music-explorer.git
cd fourier-music-explorer

# Serve locally (Python 3)
python3 -m http.server 8000

# Or with Node.js
npx serve .

# Open browser to http://localhost:8000
```

## 📁 Project Structure

```
fourier-music-explorer/
├── index.html                 # Navigation hub
├── spectrum-analyzer.html     # Real-time FFT analysis
├── interval-calculator.html   # Musical interval mathematics
├── beat-generator.html        # Wave interference demonstration
├── fourier-analysis.html      # Mathematical reference
├── equal-temperament.html     # Tuning system theory
├── beat-frequency.html        # Wave mathematics reference
├── logarithmic-scales.html    # Perception mathematics
├── styles/
│   ├── style.css             # Main stylesheet
│   ├── index.css             # Landing page styles
│   └── math-reference.css    # Mathematical reference styles
├── src/
│   ├── main.js               # Application entry point
│   ├── audio.js              # Web Audio API handling
│   ├── analysis.js           # FFT and peak detection
│   ├── ui.js                 # DOM manipulation and charts
│   └── utils.js              # Mathematical utilities
├── netlify.toml              # Netlify configuration
├── _headers                  # Security and caching headers
└── README.md                 # This file
```

## 🎼 How It Works

### Audio Analysis Pipeline
1. **Input:** Microphone via `getUserMedia()` Web Audio API
2. **Processing:** Real-time FFT using `AnalyserNode` (2048/4096 point)
3. **Analysis:** Peak detection and harmonic identification
4. **Visualization:** Live frequency spectrum with Chart.js
5. **Recognition:** Frequency-to-note conversion with cent accuracy

### Mathematical Framework
- **Window Functions:** Hann windowing for spectral leakage reduction
- **Frequency Resolution:** Δf = fs/N (sample rate / FFT size)
- **Peak Detection:** Local maxima with amplitude thresholding
- **Note Recognition:** Equal temperament: fₙ = f₀ × 2^(n/12)

## 🏆 Educational Impact

Perfect for:
- **Mathematics Students** - Seeing abstract concepts in action
- **Engineering Applications** - Real-world signal processing
- **Music Theory** - Mathematical foundations of harmony
- **Computer Science** - Algorithm implementation and optimization
- **Physics** - Wave mechanics and acoustic phenomena

## 🔬 Advanced Features

- **Real-time FFT** with configurable window sizes (1024, 2048, 4096)
- **Windowing functions** (Hann, Rectangular) for spectral analysis
- **Note detection** with frequency-to-pitch conversion
- **Interactive mathematical references** with MathJax LaTeX rendering
- **Export capabilities** (PNG charts, CSV data) for further analysis
- **Responsive design** for desktop and mobile devices
- **Accessibility features** with ARIA labels and keyboard navigation

## 📜 Mathematical References

Each mathematical concept includes:
- **Formal definitions** with precise mathematical statements
- **Complete derivations** showing step-by-step proofs
- **Historical context** and mathematical development
- **Real-world applications** in engineering and science
- **Quantitative examples** with numerical calculations
- **Advanced theory** connecting to research-level mathematics

## 🎵 Attribution

- **Mathematical Foundation:** Based on work by Joseph Fourier, Heinrich Weber, Gustav Fechner
- **Audio Processing:** Web Audio API specification
- **Visualization:** Chart.js library for interactive plotting
- **Mathematics Rendering:** MathJax for LaTeX equation display

## 📄 License

MIT License - Feel free to use for educational purposes.

## 🤝 Contributing

This project welcomes contributions, especially:
- Additional mathematical visualizations
- Enhanced audio analysis algorithms  
- Extended mathematical reference materials
- Accessibility improvements
- Mobile optimization

---

*"Where Mathematics Meets Music"* - Exploring the beautiful intersection of pure mathematics and musical harmony through interactive technology.