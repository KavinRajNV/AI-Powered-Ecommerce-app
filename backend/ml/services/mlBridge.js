import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODELS_PATH = path.join(__dirname, '../models');
const SCRIPT_PATH = path.join(__dirname, 'analyze.py');

/**
 * Validates image quality (Resolution, Brightness)
 * @param {string} imagePath 
 */
export const validateImage = async (imagePath) => {
    // Simple check if file exists and size is reasonable
    if (!fs.existsSync(imagePath)) {
        return { success: false, error: "Image file not found" };
    }

    const stats = fs.statSync(imagePath);
    if (stats.size > 5 * 1024 * 1024) {
        return { success: false, error: "Image size too large (>5MB)" };
    }

    // In a real scenario, we might use 'sharp' or similar to check resolution/brightness
    // For this local ML implementation, we rely on the Python script's face detection as the primary validator
    return { success: true };
};

/**
 * Runs the Python ML analysis on an image
 * @param {string} imagePath 
 */
export const analyzeImage = (imagePath) => {
    return new Promise((resolve, reject) => {
        const pythonProcess = spawn('python', [
            SCRIPT_PATH,
            '--image', imagePath,
            '--model_path', MODELS_PATH
        ]);

        let outputData = '';
        let errorData = '';

        pythonProcess.stdout.on('data', (data) => {
            outputData += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorData += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error(`Python process exited with code ${code}: ${errorData}`);
                return resolve({ success: false, error: "ML analysis failed" });
            }

            try {
                // Find the first JSON block in output (in case of warnings)
                const jsonMatch = outputData.match(/\{.*\}/s);
                if (jsonMatch) {
                    const result = JSON.parse(jsonMatch[0]);
                    resolve(result);
                } else {
                    resolve({ success: false, error: "Invalid ML output format" });
                }
            } catch (e) {
                console.error("Failed to parse ML output:", e, outputData);
                resolve({ success: false, error: "Critical error in ML communication" });
            }
        });
    });
};

/**
 * Calculates body type based on BMI
 * @param {number} height 
 * @param {number} weight 
 */
export const calculateBodyType = (height, weight) => {
    if (!height || !weight || height <= 0) return "Regular";

    // Height in meters
    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);

    if (bmi < 18.5) return "slim";
    if (bmi < 25) return "average";
    return "heavy";
};
