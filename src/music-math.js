/**
 * Musical Mathematics Tools for Fourier Music Explorer
 * Handles interval calculation and beat frequency generation
 */

class MusicMathTools {
    constructor() {
        this.audioContext = null;
        this.oscillator1 = null;
        this.oscillator2 = null;
        this.gainNode = null;
        this.isPlaying = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeCalculations();
    }
    
    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.elements = {
            // Interval Calculator
            freq1: document.getElementById('freq1'),
            freq2: document.getElementById('freq2'),
            note1: document.getElementById('note1'),
            note2: document.getElementById('note2'),
            intervalName: document.getElementById('interval-name'),
            frequencyRatio: document.getElementById('frequency-ratio'),
            centsValue: document.getElementById('cents-value'),
            semitonesValue: document.getElementById('semitones-value'),
            
            // Beat Generator
            baseFreq: document.getElementById('base-freq'),
            beatRate: document.getElementById('beat-rate'),
            beatRateValue: document.getElementById('beat-rate-value'),
            volume: document.getElementById('volume'),
            volumeValue: document.getElementById('volume-value'),
            beatFreq1: document.getElementById('beat-freq1'),
            beatFreq2: document.getElementById('beat-freq2'),
            playBeats: document.getElementById('play-beats'),
            stopBeats: document.getElementById('stop-beats')
        };
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Interval Calculator
        this.elements.freq1.addEventListener('input', () => this.calculateInterval());
        this.elements.freq2.addEventListener('input', () => this.calculateInterval());
        
        // Beat Generator
        this.elements.baseFreq.addEventListener('input', () => this.updateBeatFrequencies());
        this.elements.beatRate.addEventListener('input', () => {
            this.elements.beatRateValue.textContent = parseFloat(this.elements.beatRate.value).toFixed(1) + ' Hz';
            this.updateBeatFrequencies();
        });
        this.elements.volume.addEventListener('input', () => {
            this.elements.volumeValue.textContent = this.elements.volume.value + '%';
            if (this.isPlaying) {
                this.updateVolume();
            }
        });
        
        this.elements.playBeats.addEventListener('click', () => this.startBeating());
        this.elements.stopBeats.addEventListener('click', () => this.stopBeating());
    }
    
    /**
     * Initialize calculations with default values
     */
    initializeCalculations() {
        this.calculateInterval();
        this.updateBeatFrequencies();
    }
    
    /**
     * Calculate musical interval between two frequencies
     */
    calculateInterval() {
        const f1 = parseFloat(this.elements.freq1.value);
        const f2 = parseFloat(this.elements.freq2.value);
        
        if (!f1 || !f2 || f1 <= 0 || f2 <= 0) {
            this.clearIntervalResults();
            return;
        }
        
        // Update note names
        this.elements.note1.textContent = window.FourierUtils.frequencyToNote(f1);
        this.elements.note2.textContent = window.FourierUtils.frequencyToNote(f2);
        
        // Calculate ratio (higher frequency / lower frequency)
        const ratio = Math.max(f1, f2) / Math.min(f1, f2);
        
        // Calculate cents: 1200 * log2(ratio)
        const cents = 1200 * Math.log2(ratio);
        
        // Calculate semitones: 12 * log2(ratio)
        const semitones = 12 * Math.log2(ratio);
        
        // Update display
        this.elements.frequencyRatio.textContent = this.formatRatio(ratio);
        this.elements.centsValue.textContent = cents.toFixed(1) + '¢';
        this.elements.semitonesValue.textContent = semitones.toFixed(2);
        this.elements.intervalName.textContent = this.getIntervalName(semitones);
    }
    
    /**
     * Format frequency ratio with common musical ratios
     */
    formatRatio(ratio) {
        const commonRatios = [
            { value: 1.0, name: '1:1' },
            { value: 16/15, name: '16:15' },
            { value: 9/8, name: '9:8' },
            { value: 6/5, name: '6:5' },
            { value: 5/4, name: '5:4' },
            { value: 4/3, name: '4:3' },
            { value: 7/5, name: '7:5' },
            { value: 3/2, name: '3:2' },
            { value: 8/5, name: '8:5' },
            { value: 5/3, name: '5:3' },
            { value: 16/9, name: '16:9' },
            { value: 15/8, name: '15:8' },
            { value: 2.0, name: '2:1' }
        ];
        
        // Find closest common ratio (within 10 cents)
        for (const commonRatio of commonRatios) {
            const cents = Math.abs(1200 * Math.log2(ratio / commonRatio.value));
            if (cents < 10) {
                return `${commonRatio.name} (${ratio.toFixed(3)})`;
            }
        }
        
        return `${ratio.toFixed(3)}:1`;
    }
    
    /**
     * Get interval name from semitones
     */
    getIntervalName(semitones) {
        const intervals = [
            { cents: 0, name: 'Unison' },
            { cents: 100, name: 'Minor Second' },
            { cents: 200, name: 'Major Second' },
            { cents: 300, name: 'Minor Third' },
            { cents: 400, name: 'Major Third' },
            { cents: 500, name: 'Perfect Fourth' },
            { cents: 600, name: 'Tritone' },
            { cents: 700, name: 'Perfect Fifth' },
            { cents: 800, name: 'Minor Sixth' },
            { cents: 900, name: 'Major Sixth' },
            { cents: 1000, name: 'Minor Seventh' },
            { cents: 1100, name: 'Major Seventh' },
            { cents: 1200, name: 'Octave' }
        ];
        
        const cents = semitones * 100;
        
        // Find closest interval (within 50 cents)
        let closestInterval = intervals[0];
        let smallestDifference = Math.abs(cents - intervals[0].cents);
        
        for (const interval of intervals) {
            const difference = Math.abs(cents - interval.cents);
            if (difference < smallestDifference) {
                smallestDifference = difference;
                closestInterval = interval;
            }
        }
        
        if (smallestDifference < 50) {
            const deviation = cents - closestInterval.cents;
            if (Math.abs(deviation) > 5) {
                const direction = deviation > 0 ? '+' : '';
                return `${closestInterval.name} (${direction}${deviation.toFixed(0)}¢)`;
            }
            return closestInterval.name;
        }
        
        return `${cents.toFixed(0)}¢`;
    }
    
    /**
     * Clear interval calculation results
     */
    clearIntervalResults() {
        this.elements.note1.textContent = '--';
        this.elements.note2.textContent = '--';
        this.elements.intervalName.textContent = '--';
        this.elements.frequencyRatio.textContent = '--';
        this.elements.centsValue.textContent = '--';
        this.elements.semitonesValue.textContent = '--';
    }
    
    /**
     * Update beat frequencies display
     */
    updateBeatFrequencies() {
        const baseFreq = parseFloat(this.elements.baseFreq.value);
        const beatRate = parseFloat(this.elements.beatRate.value);
        
        if (!baseFreq || baseFreq <= 0) return;
        
        const freq1 = baseFreq - (beatRate / 2);
        const freq2 = baseFreq + (beatRate / 2);
        
        this.elements.beatFreq1.textContent = freq1.toFixed(1) + ' Hz';
        this.elements.beatFreq2.textContent = freq2.toFixed(1) + ' Hz';
    }
    
    /**
     * Initialize Web Audio context for beat generation
     */
    async initializeAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
        }
    }
    
    /**
     * Start playing beating frequencies
     */
    async startBeating() {
        try {
            await this.initializeAudioContext();
            
            const baseFreq = parseFloat(this.elements.baseFreq.value);
            const beatRate = parseFloat(this.elements.beatRate.value);
            const volume = parseFloat(this.elements.volume.value) / 100;
            
            const freq1 = baseFreq - (beatRate / 2);
            const freq2 = baseFreq + (beatRate / 2);
            
            // Create gain node for volume control
            this.gainNode = this.audioContext.createGain();
            this.gainNode.gain.setValueAtTime(volume * 0.1, this.audioContext.currentTime); // Reduced volume
            this.gainNode.connect(this.audioContext.destination);
            
            // Create two oscillators for beating
            this.oscillator1 = this.audioContext.createOscillator();
            this.oscillator2 = this.audioContext.createOscillator();
            
            this.oscillator1.type = 'sine';
            this.oscillator2.type = 'sine';
            
            this.oscillator1.frequency.setValueAtTime(freq1, this.audioContext.currentTime);
            this.oscillator2.frequency.setValueAtTime(freq2, this.audioContext.currentTime);
            
            // Create individual gain nodes for each oscillator
            const gain1 = this.audioContext.createGain();
            const gain2 = this.audioContext.createGain();
            
            gain1.gain.setValueAtTime(0.5, this.audioContext.currentTime);
            gain2.gain.setValueAtTime(0.5, this.audioContext.currentTime);
            
            // Connect the audio graph
            this.oscillator1.connect(gain1);
            this.oscillator2.connect(gain2);
            gain1.connect(this.gainNode);
            gain2.connect(this.gainNode);
            
            // Start oscillators
            this.oscillator1.start();
            this.oscillator2.start();
            
            this.isPlaying = true;
            this.elements.playBeats.disabled = true;
            this.elements.stopBeats.disabled = false;
            
        } catch (error) {
            console.error('Error starting beat generation:', error);
        }
    }
    
    /**
     * Stop playing beating frequencies
     */
    stopBeating() {
        if (this.oscillator1) {
            this.oscillator1.stop();
            this.oscillator1 = null;
        }
        
        if (this.oscillator2) {
            this.oscillator2.stop();
            this.oscillator2 = null;
        }
        
        if (this.gainNode) {
            this.gainNode.disconnect();
            this.gainNode = null;
        }
        
        this.isPlaying = false;
        this.elements.playBeats.disabled = false;
        this.elements.stopBeats.disabled = true;
    }
    
    /**
     * Update volume while playing
     */
    updateVolume() {
        if (this.gainNode) {
            const volume = parseFloat(this.elements.volume.value) / 100;
            this.gainNode.gain.setValueAtTime(volume * 0.1, this.audioContext.currentTime);
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.musicMathTools = new MusicMathTools();
});

// Export for use in other modules
window.MusicMathTools = MusicMathTools;
