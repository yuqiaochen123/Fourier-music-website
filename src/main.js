/**
 * Main application entry point for Fourier Music Explorer
 * Coordinates between audio processing, analysis, and UI components
 */

class FourierMusicExplorer {
    constructor() {
        this.isInitialized = false;
        this.analysisInterval = null;
        this.updateFrequency = 20; // Update UI 20 times per second for smoother note detection
        this.lastUpdateTime = 0;
        
        this.initialize();
    }
    
    /**
     * Initialize the application
     */
    async initialize() {
        try {
            console.log('Initializing Fourier Music Explorer...');
            
            // Wait for all modules to be loaded
            await this.waitForModules();
            
            // Setup real-time analysis
            this.setupRealTimeAnalysis();
            
            // Setup keyboard shortcuts
            this.setupKeyboardShortcuts();
            
            this.isInitialized = true;
            console.log('Fourier Music Explorer initialized successfully');
            
            // Show welcome message
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showErrorMessage('Failed to initialize the application. Please refresh the page.');
        }
    }
    
    /**
     * Wait for all required modules to be loaded
     */
    async waitForModules() {
        const requiredModules = [
            'FourierUtils',
            'AudioProcessor', 
            'SpectralAnalyzer',
            'UIManager'
        ];
        
        const maxWaitTime = 5000; // 5 seconds
        const checkInterval = 100; // 100ms
        let elapsed = 0;
        
        while (elapsed < maxWaitTime) {
            const allLoaded = requiredModules.every(module => window[module]);
            
            if (allLoaded) {
                return;
            }
            
            await new Promise(resolve => setTimeout(resolve, checkInterval));
            elapsed += checkInterval;
        }
        
        throw new Error('Timeout waiting for modules to load');
    }
    
    /**
     * Setup real-time analysis loop
     */
    setupRealTimeAnalysis() {
        // Connect audio processor to analysis pipeline
        window.audioProcessor.onDataUpdate = (frequencyData) => {
            if (!frequencyData) return;
            
            // Throttle updates to reduce lag
            const now = Date.now();
            if (now - this.lastUpdateTime < (1000 / this.updateFrequency)) {
                return;
            }
            this.lastUpdateTime = now;
            
            // Update spectral analyzer with new data
            window.spectralAnalyzer.currentData = frequencyData;
            
            // Update chart in real-time (but not in snapshot mode)
            if (!window.uiManager.isSnapshotMode) {
                window.uiManager.updateChart(frequencyData);
            }
        };
    }
    
    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Only handle shortcuts when not typing in input fields
            if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT') {
                return;
            }
            
            switch (event.key.toLowerCase()) {
                case ' ':
                    // Spacebar to toggle microphone
                    event.preventDefault();
                    if (window.uiManager) {
                        window.uiManager.toggleMicrophone();
                    }
                    break;
                    
                case 's':
                    // S for snapshot
                    if (event.ctrlKey || event.metaKey) {
                        event.preventDefault();
                        if (window.uiManager && !window.uiManager.elements.snapshotBtn.disabled) {
                            window.uiManager.takeSnapshot();
                        }
                    }
                    break;
                    
                case 'r':
                    // R for reset
                    if (event.ctrlKey || event.metaKey) {
                        event.preventDefault();
                        if (window.uiManager) {
                            window.uiManager.resetAnalysis();
                        }
                    }
                    break;
                    
                case 'e':
                    // E for export
                    if (event.ctrlKey || event.metaKey) {
                        event.preventDefault();
                        if (window.uiManager && !window.uiManager.elements.exportPng.disabled) {
                            window.uiManager.exportChartAsPNG();
                        }
                    }
                    break;
            }
        });
    }
    
    /**
     * Show welcome message
     */
    showWelcomeMessage() {
        const welcomeMessage = `
            Welcome to Fourier Music Explorer! 🎵
            
            Here's how to get started:
            • Upload an audio file or use your microphone
            • Click "Snapshot" to analyze the current spectrum
            • Explore the harmonic analysis table
            • Export your findings as PNG or CSV
            
            Keyboard shortcuts:
            • Space: Toggle microphone
            • Ctrl+S: Take snapshot
            • Ctrl+R: Reset analysis
            • Ctrl+E: Export chart
            
            Ready to explore the mathematics of music!
        `;
        
        console.log(welcomeMessage);
        
        // Show a brief notification
        if (window.uiManager) {
            window.uiManager.updateMicStatus('info', 'Ready to analyze music! Upload a file or use your microphone.');
        }
    }
    
    /**
     * Show error message
     * @param {string} message - Error message
     */
    showErrorMessage(message) {
        console.error(message);
        
        if (window.uiManager) {
            window.uiManager.updateMicStatus('error', message);
        }
    }
    
    /**
     * Handle application errors
     * @param {Error} error - Error object
     */
    handleError(error) {
        console.error('Application error:', error);
        
        const userMessage = this.getUserFriendlyErrorMessage(error);
        this.showErrorMessage(userMessage);
    }
    
    /**
     * Convert technical errors to user-friendly messages
     * @param {Error} error - Error object
     * @returns {string} User-friendly error message
     */
    getUserFriendlyErrorMessage(error) {
        if (error.name === 'NotAllowedError') {
            return 'Microphone access denied. Please allow microphone access in your browser settings.';
        } else if (error.name === 'NotFoundError') {
            return 'No microphone found. Please connect a microphone and try again.';
        } else if (error.name === 'NotSupportedError') {
            return 'Your browser does not support the required audio features. Please try a modern browser.';
        } else if (error.message.includes('decodeAudioData')) {
            return 'Unable to process the audio file. Please try a different file format (WAV, MP3, M4A).';
        } else {
            return 'An unexpected error occurred. Please refresh the page and try again.';
        }
    }
    
    /**
     * Get application status
     * @returns {Object} Application status information
     */
    getStatus() {
        return {
            initialized: this.isInitialized,
            audioContextState: window.audioProcessor?.getState() || 'not-initialized',
            isRecording: window.audioProcessor?.isRecording || false,
            hasAnalysis: !!window.spectralAnalyzer?.currentData,
            isSnapshotMode: window.uiManager?.isSnapshotMode || false
        };
    }
    
    /**
     * Cleanup resources
     */
    cleanup() {
        if (this.analysisInterval) {
            clearInterval(this.analysisInterval);
            this.analysisInterval = null;
        }
        
        if (window.audioProcessor) {
            window.audioProcessor.stopPlayback();
        }
        
        console.log('Fourier Music Explorer cleaned up');
    }
}

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (window.fourierApp) {
        window.fourierApp.handleError(event.error);
    }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (window.fourierApp) {
        window.fourierApp.handleError(new Error(event.reason));
    }
});

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.fourierApp = new FourierMusicExplorer();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.fourierApp) {
        window.fourierApp.cleanup();
    }
});

// Export for debugging
window.FourierMusicExplorer = FourierMusicExplorer;
