/**
 * Spectral analysis module for Fourier Music Explorer
 * Handles peak detection, fundamental frequency detection, and harmonic analysis
 */

class SpectralAnalyzer {
    constructor() {
        this.currentData = null;
        this.fundamentalFrequency = null;
        this.harmonics = [];
        this.peakThreshold = 0.01;
        this.minPeakDistance = 5;
        this.maxHarmonics = 8;
    }
    
    /**
     * Analyze frequency data to find fundamental and harmonics
     * @param {Object} frequencyData - Processed frequency data from audio processor
     * @returns {Object} Analysis results
     */
    analyze(frequencyData) {
        if (!frequencyData || !frequencyData.data) {
            return null;
        }
        
        this.currentData = frequencyData;
        
        // Find all peaks in the spectrum
        const peaks = this.findPeaks(frequencyData.data);
        
        if (peaks.length === 0) {
            return this.createEmptyResult();
        }
        
        // Find fundamental frequency (strongest peak in lower frequency range)
        this.fundamentalFrequency = this.findFundamentalFrequency(peaks, frequencyData);
        
        // Find harmonics
        this.harmonics = this.findHarmonics(peaks, this.fundamentalFrequency, frequencyData);
        
        return this.createAnalysisResult();
    }
    
    /**
     * Find peaks in frequency data
     * @param {Float32Array} data - Frequency data
     * @returns {Array} Array of peak objects
     */
    findPeaks(data) {
        const peaks = [];
        const minAmplitude = this.peakThreshold;
        
        // Find local maxima
        for (let i = 1; i < data.length - 1; i++) {
            if (data[i] > minAmplitude && 
                data[i] > data[i - 1] && 
                data[i] > data[i + 1]) {
                
                // Check minimum distance from existing peaks
                const isFarEnough = peaks.every(peak => 
                    Math.abs(peak.index - i) >= this.minPeakDistance
                );
                
                if (isFarEnough) {
                    peaks.push({
                        index: i,
                        amplitude: data[i],
                        frequency: window.FourierUtils.binToFrequency(
                            i, 
                            this.currentData.sampleRate, 
                            this.currentData.fftSize
                        )
                    });
                }
            }
        }
        
        // Sort by amplitude (descending)
        peaks.sort((a, b) => b.amplitude - a.amplitude);
        
        return peaks;
    }
    
    /**
     * Find fundamental frequency from peaks
     * @param {Array} peaks - Array of detected peaks
     * @param {Object} frequencyData - Frequency data metadata
     * @returns {Object} Fundamental frequency object
     */
    findFundamentalFrequency(peaks, frequencyData) {
        if (peaks.length === 0) return null;
        
        // Look for fundamental in the lower frequency range (20Hz - 2000Hz)
        const lowFreqPeaks = peaks.filter(peak => 
            peak.frequency >= 20 && peak.frequency <= 2000
        );
        
        if (lowFreqPeaks.length === 0) {
            // If no peaks in low range, use the strongest peak
            return peaks[0];
        }
        
        // Among low frequency peaks, prefer those that have harmonics
        let bestFundamental = lowFreqPeaks[0];
        let maxHarmonicCount = 0;
        
        for (const peak of lowFreqPeaks.slice(0, 5)) { // Check top 5 low freq peaks
            const harmonicCount = this.countHarmonics(peaks, peak.frequency);
            if (harmonicCount > maxHarmonicCount) {
                maxHarmonicCount = harmonicCount;
                bestFundamental = peak;
            }
        }
        
        return bestFundamental;
    }
    
    /**
     * Count how many harmonics exist for a given fundamental
     * @param {Array} peaks - All detected peaks
     * @param {number} fundamentalFreq - Fundamental frequency
     * @returns {number} Number of harmonics found
     */
    countHarmonics(peaks, fundamentalFreq) {
        let count = 0;
        const tolerance = 0.05; // 5% tolerance for harmonic detection
        
        for (let harmonic = 2; harmonic <= this.maxHarmonics; harmonic++) {
            const expectedFreq = fundamentalFreq * harmonic;
            const hasHarmonic = peaks.some(peak => {
                const ratio = peak.frequency / expectedFreq;
                return ratio >= (1 - tolerance) && ratio <= (1 + tolerance);
            });
            
            if (hasHarmonic) count++;
        }
        
        return count;
    }
    
    /**
     * Find harmonics of the fundamental frequency
     * @param {Array} peaks - All detected peaks
     * @param {Object} fundamental - Fundamental frequency object
     * @param {Object} frequencyData - Frequency data metadata
     * @returns {Array} Array of harmonic objects
     */
    findHarmonics(peaks, fundamental, frequencyData) {
        if (!fundamental) return [];
        
        const harmonics = [];
        const tolerance = 0.05; // 5% tolerance
        
        for (let harmonic = 2; harmonic <= this.maxHarmonics; harmonic++) {
            const expectedFreq = fundamental.frequency * harmonic;
            
            // Find the closest peak to the expected harmonic frequency
            let bestMatch = null;
            let bestDistance = Infinity;
            
            for (const peak of peaks) {
                const distance = Math.abs(peak.frequency - expectedFreq);
                const ratio = peak.frequency / expectedFreq;
                
                // Check if within tolerance
                if (ratio >= (1 - tolerance) && ratio <= (1 + tolerance)) {
                    if (distance < bestDistance) {
                        bestDistance = distance;
                        bestMatch = peak;
                    }
                }
            }
            
            if (bestMatch) {
                harmonics.push({
                    rank: harmonic,
                    frequency: bestMatch.frequency,
                    amplitude: bestMatch.amplitude,
                    expectedRatio: harmonic,
                    actualRatio: bestMatch.frequency / fundamental.frequency,
                    note: window.FourierUtils.frequencyToNote(bestMatch.frequency),
                    peak: bestMatch
                });
            } else {
                // Add placeholder for missing harmonic
                harmonics.push({
                    rank: harmonic,
                    frequency: expectedFreq,
                    amplitude: 0,
                    expectedRatio: harmonic,
                    actualRatio: harmonic,
                    note: window.FourierUtils.frequencyToNote(expectedFreq),
                    peak: null
                });
            }
        }
        
        return harmonics;
    }
    
    /**
     * Create analysis result object
     * @returns {Object} Complete analysis results
     */
    createAnalysisResult() {
        const result = {
            fundamental: this.fundamentalFrequency,
            harmonics: this.harmonics,
            allPeaks: this.findPeaks(this.currentData.data),
            metadata: {
                sampleRate: this.currentData.sampleRate,
                fftSize: this.currentData.fftSize,
                frequencyResolution: this.currentData.frequencyResolution,
                maxFrequency: this.currentData.maxFrequency,
                analysisTime: new Date().toISOString()
            }
        };
        
        // Add fundamental to harmonics array for display
        if (this.fundamentalFrequency) {
            result.harmonics.unshift({
                rank: 1,
                frequency: this.fundamentalFrequency.frequency,
                amplitude: this.fundamentalFrequency.amplitude,
                expectedRatio: 1,
                actualRatio: 1,
                note: window.FourierUtils.frequencyToNote(this.fundamentalFrequency.frequency),
                peak: this.fundamentalFrequency,
                isFundamental: true
            });
        }
        
        return result;
    }
    
    /**
     * Create empty analysis result
     * @returns {Object} Empty result structure
     */
    createEmptyResult() {
        return {
            fundamental: null,
            harmonics: [],
            allPeaks: [],
            metadata: {
                sampleRate: this.currentData?.sampleRate || 0,
                fftSize: this.currentData?.fftSize || 0,
                frequencyResolution: this.currentData?.frequencyResolution || 0,
                maxFrequency: this.currentData?.maxFrequency || 0,
                analysisTime: new Date().toISOString()
            }
        };
    }
    
    /**
     * Update analysis parameters
     * @param {Object} params - Analysis parameters
     */
    updateParameters(params) {
        if (params.peakThreshold !== undefined) {
            this.peakThreshold = params.peakThreshold;
        }
        if (params.minPeakDistance !== undefined) {
            this.minPeakDistance = params.minPeakDistance;
        }
        if (params.maxHarmonics !== undefined) {
            this.maxHarmonics = params.maxHarmonics;
        }
    }
    
    /**
     * Get frequency data for visualization
     * @returns {Array} Array of frequency/amplitude pairs
     */
    getVisualizationData() {
        if (!this.currentData) return [];
        
        const data = [];
        const maxFreq = Math.min(this.currentData.maxFrequency, 8000); // Limit to 8kHz for display
        const maxBin = Math.floor(maxFreq / this.currentData.frequencyResolution);
        
        for (let i = 0; i < Math.min(this.currentData.data.length, maxBin); i++) {
            const frequency = window.FourierUtils.binToFrequency(
                i, 
                this.currentData.sampleRate, 
                this.currentData.fftSize
            );
            
            data.push({
                frequency: frequency,
                amplitude: this.currentData.data[i]
            });
        }
        
        return data;
    }
    
    /**
     * Export analysis data as CSV
     * @returns {Array} Data ready for CSV export
     */
    getExportData() {
        const data = [];
        
        // Add fundamental
        if (this.fundamentalFrequency) {
            data.push({
                frequency: this.fundamentalFrequency.frequency,
                amplitude: this.fundamentalFrequency.amplitude,
                note: window.FourierUtils.frequencyToNote(this.fundamentalFrequency.frequency)
            });
        }
        
        // Add harmonics
        for (const harmonic of this.harmonics) {
            if (harmonic.amplitude > 0) {
                data.push({
                    frequency: harmonic.frequency,
                    amplitude: harmonic.amplitude,
                    note: harmonic.note
                });
            }
        }
        
        return data;
    }
}

// Create global analyzer instance
window.spectralAnalyzer = new SpectralAnalyzer();

// Export for use in other modules
window.SpectralAnalyzer = SpectralAnalyzer;
