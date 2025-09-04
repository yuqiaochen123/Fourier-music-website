/**
 * Audio handling module for Fourier Music Explorer
 * Manages audio input from files and microphone, FFT analysis
 */

class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.audioBuffer = null;
        this.isRecording = false;
        this.animationId = null;
        this.onDataUpdate = null;
        
        // FFT settings
        this.fftSize = 2048;
        this.smoothingTimeConstant = 0.8;
        
        // Frequency data arrays
        this.frequencyData = null;
        this.timeData = null;
        
        this.initializeAudioContext();
    }
    
    /**
     * Initialize Web Audio API context
     */
    async initializeAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.setupAnalyser();
            console.log('Audio context initialized successfully');
        } catch (error) {
            console.error('Failed to initialize audio context:', error);
            this.showError('Failed to initialize audio system. Please check your browser compatibility.');
        }
    }
    
    /**
     * Setup analyser node for FFT analysis
     */
    setupAnalyser() {
        if (!this.audioContext) return;
        
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = this.fftSize;
        this.analyser.smoothingTimeConstant = this.smoothingTimeConstant;
        
        // Create frequency and time data arrays
        this.frequencyData = new Float32Array(this.analyser.frequencyBinCount);
        this.timeData = new Float32Array(this.analyser.frequencyBinCount);
    }
    
    
    /**
     * Start microphone recording
     */
    async startMicrophone() {
        try {
            if (!this.audioContext) {
                await this.initializeAudioContext();
            }
            
            // Resume audio context if suspended
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                } 
            });
            
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            this.microphone.connect(this.analyser);
            
            this.isRecording = true;
            this.startAnalysis();
            
            this.updateStatus('success', 'Microphone connected and recording');
            console.log('Microphone recording started');
            
        } catch (error) {
            console.error('Error accessing microphone:', error);
            if (error.name === 'NotAllowedError') {
                this.updateStatus('error', 'Microphone access denied. Please allow microphone access and try again.');
            } else {
                this.updateStatus('error', 'Failed to access microphone. Please check your device settings.');
            }
        }
    }
    
    /**
     * Stop microphone recording
     */
    stopMicrophone() {
        if (this.microphone) {
            this.microphone.disconnect();
            this.microphone = null;
        }
        
        this.isRecording = false;
        this.stopAnalysis();
        this.updateStatus('info', 'Microphone recording stopped');
        console.log('Microphone recording stopped');
    }
    
    /**
     * Start FFT analysis loop
     */
    startAnalysis() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        const analyze = () => {
            if (this.analyser) {
                // Get frequency data
                this.analyser.getFloatFrequencyData(this.frequencyData);
                this.analyser.getFloatTimeDomainData(this.timeData);
                
                // Convert to positive values and apply window function
                const processedData = this.processFrequencyData();
                
                // Notify UI of new data
                if (this.onDataUpdate) {
                    this.onDataUpdate(processedData);
                }
            }
            
            this.animationId = requestAnimationFrame(analyze);
        };
        
        analyze();
    }
    
    /**
     * Stop FFT analysis loop
     */
    stopAnalysis() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    /**
     * Process frequency data for analysis
     * @returns {Object} Processed frequency data with metadata
     */
    processFrequencyData() {
        if (!this.frequencyData || !this.audioContext) {
            return null;
        }
        
        // Convert to positive values (FFT returns dB values)
        const positiveData = new Float32Array(this.frequencyData.length);
        for (let i = 0; i < this.frequencyData.length; i++) {
            positiveData[i] = Math.pow(10, this.frequencyData[i] / 20);
        }
        
        // Apply smoothing
        const smoothedData = window.FourierUtils.smoothFrequencyData(positiveData, 3);
        
        return {
            data: smoothedData,
            sampleRate: this.audioContext.sampleRate,
            fftSize: this.fftSize,
            frequencyResolution: window.FourierUtils.getFrequencyResolution(
                this.audioContext.sampleRate, 
                this.fftSize
            ),
            maxFrequency: this.audioContext.sampleRate / 2
        };
    }
    
    /**
     * Update FFT size
     * @param {number} size - New FFT size
     */
    updateFFTSize(size) {
        this.fftSize = size;
        if (this.analyser) {
            this.analyser.fftSize = size;
            this.frequencyData = new Float32Array(this.analyser.frequencyBinCount);
            this.timeData = new Float32Array(this.analyser.frequencyBinCount);
        }
        console.log(`FFT size updated to ${size}`);
    }
    
    /**
     * Get current frequency data for snapshot
     * @returns {Object} Current frequency data
     */
    getSnapshot() {
        if (!this.analyser || !this.frequencyData) {
            return null;
        }
        
        // Get fresh data
        this.analyser.getFloatFrequencyData(this.frequencyData);
        return this.processFrequencyData();
    }
    
    /**
     * Stop all audio playback and recording
     */
    stopPlayback() {
        this.stopAnalysis();
        this.stopMicrophone();
        
        // Disconnect all sources
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
    
    /**
     * Update status message
     * @param {string} type - Status type ('success', 'error', 'info')
     * @param {string} message - Status message
     */
    updateStatus(type, message) {
        // This will be connected to UI update function
        if (window.updateAudioStatus) {
            window.updateAudioStatus(type, message);
        }
    }
    
    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        console.error(message);
        this.updateStatus('error', message);
    }
    
    /**
     * Check if audio context is ready
     * @returns {boolean} True if ready
     */
    isReady() {
        return this.audioContext && this.analyser;
    }
    
    /**
     * Get audio context state
     * @returns {string} Audio context state
     */
    getState() {
        return this.audioContext ? this.audioContext.state : 'not-initialized';
    }
}

// Create global audio processor instance
window.audioProcessor = new AudioProcessor();

// Export for use in other modules
window.AudioProcessor = AudioProcessor;
